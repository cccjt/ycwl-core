package com.ycwlsoft.framework.config;

import com.ycwlsoft.framework.logging.RequestLoggingFilter;
import jakarta.servlet.DispatcherType;
import jakarta.servlet.Filter;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.core.Ordered;
import org.springframework.web.servlet.DispatcherServlet;

/** 仅为 Servlet Web 应用注册请求日志。 */
@AutoConfiguration
@ConditionalOnClass({Filter.class, DispatcherServlet.class})
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@EnableConfigurationProperties(FrameworkLoggingProperties.class)
@ConditionalOnProperty(prefix = "ycwl.framework.logging", name = "enabled", havingValue = "true", matchIfMissing = true)
public class FrameworkLoggingAutoConfiguration {
    /** 放在链路观测过滤器之后，尽量复用已有 traceId。 */
    @Bean
    public FilterRegistrationBean<RequestLoggingFilter> frameworkRequestLoggingFilter(FrameworkLoggingProperties properties) {
        var registration = new FilterRegistrationBean<>(new RequestLoggingFilter(properties));
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 10);
        registration.setAsyncSupported(true);
        registration.setDispatcherTypes(DispatcherType.REQUEST, DispatcherType.ASYNC, DispatcherType.ERROR);
        return registration;
    }
}
