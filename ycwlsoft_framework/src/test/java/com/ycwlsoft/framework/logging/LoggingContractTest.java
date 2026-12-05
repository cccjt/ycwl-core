package com.ycwlsoft.framework.logging;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.ycwlsoft.framework.config.FrameworkLoggingProperties;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockAsyncContext;
import jakarta.servlet.AsyncEvent;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.boot.logging.logback.StructuredLogEncoder;
import java.nio.charset.StandardCharsets;

import static org.assertj.core.api.Assertions.*;

/** 请求与异步上下文契约，避免线程复用串号和敏感信息泄漏。 */
class LoggingContractTest {
    @AfterEach void clear() { MDC.clear(); }

    @Test void actualBootJsonEncoderWritesRequestFieldsWithoutDuplicateKeys() throws Exception {
        var logger = (Logger) LoggerFactory.getLogger(RequestLoggingFilter.class);
        var appender = new ListAppender<ILoggingEvent>() {
            @Override protected void append(ILoggingEvent event) {
                event.prepareForDeferredProcessing();
                super.append(event);
            }
        };
        appender.start();
        logger.addAppender(appender);
        var encoder = new StructuredLogEncoder();
        var encoderContext = new ch.qos.logback.classic.LoggerContext();
        encoderContext.putObject(org.springframework.core.env.Environment.class.getName(),
                new org.springframework.mock.env.MockEnvironment());
        encoder.setContext(encoderContext);
        encoder.setFormat("logstash");
        encoder.start();
        try {
            var request = new MockHttpServletRequest("GET", "/test");
            request.addHeader("X-Request-Id", "encoder-test");
            new RequestLoggingFilter(new FrameworkLoggingProperties()).doFilter(request,
                    new MockHttpServletResponse(), (req, res) -> { });
            var json = new String(encoder.encode(appender.list.getFirst()), StandardCharsets.UTF_8);
            assertThat(json).contains("\"requestId\":\"encoder-test\"").contains("\"status\":200");
        } finally {
            encoder.stop();
            encoderContext.stop();
            logger.detachAppender(appender);
        }
    }

    @Test void preservesRequestIdAndRestoresCallerContextEvenOnFailure() {
        var request = new MockHttpServletRequest("GET", "/items/secret");
        request.addHeader("X-Request-Id", "safe-123");
        var response = new MockHttpServletResponse();
        MDC.put("requestId", "outer");
        assertThatThrownBy(() -> new RequestLoggingFilter(new FrameworkLoggingProperties())
                .doFilter(request, response, (req, res) -> {
                    assertThat(MDC.get("requestId")).isEqualTo("safe-123");
                    throw new IllegalStateException("test");
                })).isInstanceOf(IllegalStateException.class);
        assertThat(response.getHeader("X-Request-Id")).isEqualTo("safe-123");
        assertThat(MDC.get("requestId")).isEqualTo("outer");
    }

    @Test void logsOnlyMatchedRouteAndRejectsUntrustedRequestId() throws Exception {
        var logger = (Logger) LoggerFactory.getLogger(RequestLoggingFilter.class);
        var appender = new ListAppender<ILoggingEvent>();
        appender.start();
        logger.addAppender(appender);
        try {
            var request = new MockHttpServletRequest("GET", "/items/secret");
            request.setQueryString("token=secret");
            request.addHeader("X-Request-Id", "bad\r\nsecret");
            var response = new MockHttpServletResponse();
            new RequestLoggingFilter(new FrameworkLoggingProperties()).doFilter(request, response,
                    (req, res) -> req.setAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE, "/items/{id}"));
            assertThat(response.getHeader("X-Request-Id")).matches("[A-Za-z0-9._-]{1,64}");
            assertThat(appender.list).hasSize(1);
            var event = appender.list.getFirst();
            assertThat(event.getFormattedMessage()).doesNotContain("secret");
            assertThat(event.getKeyValuePairs().toString()).contains("/items/{id}").doesNotContain("secret");
            assertThat(MDC.get("requestId")).isNull();
        } finally { logger.detachAppender(appender); }
    }

    @Test void asynchronousRequestIsLoggedOnlyOnCompletion() throws Exception {
        var logger = (Logger) LoggerFactory.getLogger(RequestLoggingFilter.class);
        var appender = new ListAppender<ILoggingEvent>();
        appender.start();
        logger.addAppender(appender);
        try {
            var request = new MockHttpServletRequest("GET", "/async");
            request.setAsyncSupported(true);
            var response = new MockHttpServletResponse();
            new RequestLoggingFilter(new FrameworkLoggingProperties()).doFilter(request, response,
                    (req, res) -> req.startAsync(req, res));
            assertThat(appender.list).isEmpty();
            response.setStatus(202);
            request.getAsyncContext().complete();
            assertThat(appender.list).hasSize(1);
            assertThat(appender.list.getFirst().getKeyValuePairs())
                    .anySatisfy(pair -> {
                        assertThat(pair.key).isEqualTo("status");
                        assertThat(pair.value).isEqualTo(202);
                    });
        } finally { logger.detachAppender(appender); }
    }

    @Test void taskDecoratorPropagatesSnapshotAndRestoresWorkerContext() {
        MDC.put("requestId", "submitted");
        Runnable task = new MdcTaskDecorator().decorate(() -> {
            assertThat(MDC.get("requestId")).isEqualTo("submitted");
            MDC.put("leaked", "value");
            throw new IllegalStateException("test");
        });
        MDC.put("requestId", "worker");
        assertThatThrownBy(task::run).isInstanceOf(IllegalStateException.class);
        assertThat(MDC.get("requestId")).isEqualTo("worker");
        assertThat(MDC.get("leaked")).isNull();
    }

    @Test void timeoutFallbackLogsFinalStatusInsteadOfIntermediateTimeout() throws Exception {
        var logger = (Logger) LoggerFactory.getLogger(RequestLoggingFilter.class);
        var appender = new ListAppender<ILoggingEvent>();
        appender.start();
        logger.addAppender(appender);
        try {
            var request = new MockHttpServletRequest("GET", "/async-fallback");
            request.setAsyncSupported(true);
            var response = new MockHttpServletResponse();
            new RequestLoggingFilter(new FrameworkLoggingProperties()).doFilter(request, response,
                    (req, res) -> req.startAsync(req, res));
            var context = (MockAsyncContext) request.getAsyncContext();
            for (var listener : context.getListeners()) listener.onTimeout(new AsyncEvent(context));
            assertThat(appender.list).isEmpty();
            // 业务超时回调返回降级结果，最终状态仍应以响应为准。
            response.setStatus(200);
            context.complete();
            assertThat(appender.list).hasSize(1);
            assertThat(appender.list.getFirst().getKeyValuePairs()).anySatisfy(pair -> {
                assertThat(pair.key).isEqualTo("status");
                assertThat(pair.value).isEqualTo(200);
            });
        } finally { logger.detachAppender(appender); }
    }
}
