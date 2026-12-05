package com.ycwlsoft.framework.logging;

import com.ycwlsoft.framework.config.FrameworkLoggingProperties;
import jakarta.servlet.AsyncEvent;
import jakarta.servlet.AsyncListener;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerMapping;

/** 请求日志只包含匹配路由和运行指标，不读取正文、查询参数或认证头。 */
public final class RequestLoggingFilter extends OncePerRequestFilter {
    private static final Logger LOG = LoggerFactory.getLogger(RequestLoggingFilter.class);
    private static final Pattern SAFE_ID = Pattern.compile("[A-Za-z0-9._-]{1,64}");
    private static final String STATE = RequestLoggingFilter.class.getName() + ".state";
    public static final String REQUEST_ID_HEADER = "X-Request-Id";
    private final long slowThresholdNanos;

    /** 启动时固定已校验的阈值，避免每次请求解析配置。 */
    public RequestLoggingFilter(FrameworkLoggingProperties properties) {
        slowThresholdNanos = properties.getSlowRequestThreshold().toNanos();
    }

    @Override
    protected boolean shouldNotFilterAsyncDispatch() { return false; }

    @Override
    protected boolean shouldNotFilterErrorDispatch() { return false; }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        RequestState state = (RequestState) request.getAttribute(STATE);
        if (state == null) {
            state = new RequestState(requestId(request), System.nanoTime(), new AtomicBoolean());
            request.setAttribute(STATE, state);
        }
        response.setHeader(REQUEST_ID_HEADER, state.requestId());
        Map<String, String> previous = MDC.getCopyOfContextMap();
        MDC.put("requestId", state.requestId());
        boolean failed = false;
        try { chain.doFilter(request, response); }
        catch (IOException | ServletException | RuntimeException | Error ex) {
            failed = true;
            throw ex;
        } finally {
            try {
                if (request.isAsyncStarted() && !failed) {
                    registerCompletion(request, response, state);
                } else {
                    logCompletion(request, response, state, failed ? 500 : response.getStatus());
                }
            } finally { MdcTaskDecorator.restore(previous); }
        }
    }

    /** 外部请求号仅用于关联；校验失败时生成新值，不作为认证或幂等标识。 */
    private String requestId(HttpServletRequest request) {
        String id = request.getHeader(REQUEST_ID_HEADER);
        if (id != null && SAFE_ID.matcher(id).matches()) return id;
        String traceId = MDC.get("traceId");
        return traceId != null && SAFE_ID.matcher(traceId).matches() ? traceId : UUID.randomUUID().toString();
    }

    /** 异步请求在最终完成后记录一次，避免将进入异步阶段误报为成功结束。 */
    private void registerCompletion(HttpServletRequest request, HttpServletResponse response, RequestState state) {
        AsyncListener listener = new AsyncListener() {
            @Override public void onComplete(AsyncEvent event) { logCompletion(request, response, state, response.getStatus()); }
            // 超时/错误仍可能由业务回调或容器分派恢复，等最终完成再记录状态。
            @Override public void onTimeout(AsyncEvent event) { }
            @Override public void onError(AsyncEvent event) { }
            @Override public void onStartAsync(AsyncEvent event) { event.getAsyncContext().addListener(this); }
        };
        try { request.getAsyncContext().addListener(listener); }
        catch (IllegalStateException completed) {
            // 完成事件与注册发生竞争时直接补记，由原子标记保证唯一。
            logCompletion(request, response, state, response.getStatus());
        }
    }

    /** 结构化字段交给 Boot 日志编码器，不拼接客户端可控的原始 URL。 */
    private void logCompletion(HttpServletRequest request, HttpServletResponse response, RequestState state, int status) {
        if (!state.logged().compareAndSet(false, true)) return;
        long elapsed = System.nanoTime() - state.startedNanos();
        Object pattern = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
        String route = pattern == null ? "[unmatched]" : pattern.toString().replaceAll("[\\r\\n]", "");
        Map<String, String> previous = MDC.getCopyOfContextMap();
        MDC.put("requestId", state.requestId());
        try {
            var event = elapsed >= slowThresholdNanos ? LOG.atWarn() : LOG.atInfo();
            // requestId 已由 MDC 输出，不能再次写同名字段，否则 JSON 编码器会拒绝整条日志。
            event.addKeyValue("method", request.getMethod())
                    .addKeyValue("route", route)
                    .addKeyValue("status", status)
                    .addKeyValue("durationMs", elapsed / 1_000_000)
                    .log("http_request");
        } finally { MdcTaskDecorator.restore(previous); }
    }

    /** 一个逻辑请求在重复分派之间共享的状态。 */
    private record RequestState(String requestId, long startedNanos, AtomicBoolean logged) { }
}
