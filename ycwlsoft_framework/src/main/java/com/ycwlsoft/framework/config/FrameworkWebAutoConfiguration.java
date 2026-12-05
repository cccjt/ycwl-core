package com.ycwlsoft.framework.config;

import com.ycwlsoft.framework.exception.GlobalException;
import com.ycwlsoft.framework.exception.ValidationExceptionAdvice;
import jakarta.servlet.Filter;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.boot.autoconfigure.web.servlet.WebMvcAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.servlet.DispatcherServlet;
import java.util.List;

/** Servlet 应用自动接入统一异常和明确来源的跨域规则。 */
@AutoConfiguration(after = WebMvcAutoConfiguration.class)
@ConditionalOnClass({Filter.class, DispatcherServlet.class})
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.SERVLET)
@EnableConfigurationProperties(FrameworkWebProperties.class)
public class FrameworkWebAutoConfiguration {
    /** 将可选 API 隔离在条件配置中，避免 MVC 反射基础 advice 时加载缺失类型。 */
    @Configuration(proxyBeanMethods = false)
    @ConditionalOnClass(name = "jakarta.validation.ValidationException")
    static class ValidationAdviceConfiguration {
        /** 仅在校验 API 存在时注册约束异常处理。 */
        @Bean
        @ConditionalOnMissingBean
        ValidationExceptionAdvice validationExceptionAdvice() {
            return new ValidationExceptionAdvice();
        }
    }

    /** 注册统一异常处理，不要求业务工程扫描框架包。 */
    @Bean
    @ConditionalOnMissingBean(GlobalException.class)
    public GlobalException globalException() {
        return new GlobalException();
    }

    /** 默认拒绝跨域，禁止携带凭据与任意来源同时开启。 */
    @Bean
    @ConditionalOnMissingBean(name = "frameworkCorsFilter")
    public FilterRegistrationBean<CorsFilter> frameworkCorsFilter(FrameworkWebProperties properties) {
        CorsConfiguration cors = new CorsConfiguration();
        cors.setAllowedOrigins(properties.getAllowedOrigins());
        cors.setAllowCredentials(properties.isAllowCredentials());
        cors.validateAllowCredentials();
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"));
        cors.setAllowedHeaders(List.of("*"));
        cors.setExposedHeaders(List.of("X-Request-Id"));
        cors.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cors);
        FilterRegistrationBean<CorsFilter> registration = new FilterRegistrationBean<>(new CorsFilter(source));
        // 请求日志在更早阶段执行，确保跨域拒绝和预检也进入统一日志。
        registration.setOrder(Ordered.HIGHEST_PRECEDENCE + 20);
        return registration;
    }
}
