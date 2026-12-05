package com.ycwlsoft.framework.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.WebApplicationContextRunner;
import org.springframework.boot.test.context.FilteredClassLoader;
import com.ycwlsoft.framework.exception.GlobalException;
import org.springframework.core.OverridingClassLoader;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.filter.CorsFilter;
import static org.assertj.core.api.Assertions.*;

/** 实际执行跨域过滤，验证默认拒绝、来源白名单和凭据限制。 */
class CorsConfigurationTest {
    private final WebApplicationContextRunner runner = new WebApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(FrameworkWebAutoConfiguration.class));

    @Test
    void unspecifiedOriginsRejectCrossOriginRequests() {
        runner.run(context -> {
            var response = preflight(context.getBean("frameworkCorsFilter", FilterRegistrationBean.class), "https://outside.example");
            assertThat(response.getStatus()).isEqualTo(403);
            assertThat(response.getHeader("Access-Control-Allow-Origin")).isNull();
        });
    }

    @Test
    void explicitOriginReceivesOnlyItsOwnCredentialGrant() {
        runner.withPropertyValues("ycwl.framework.web.allowed-origins[0]=https://client.example",
                "ycwl.framework.web.allow-credentials=true").run(context -> {
            var filter = context.getBean("frameworkCorsFilter", FilterRegistrationBean.class);
            var allowed = preflight(filter, "https://client.example");
            assertThat(allowed.getStatus()).isEqualTo(200);
            assertThat(allowed.getHeader("Access-Control-Allow-Origin")).isEqualTo("https://client.example");
            assertThat(allowed.getHeader("Access-Control-Allow-Credentials")).isEqualTo("true");
            assertThat(preflight(filter, "https://outside.example").getStatus()).isEqualTo(403);
        });
    }

    @Test
    void wildcardCredentialConfigurationFailsAtStartup() {
        runner.withPropertyValues("ycwl.framework.web.allowed-origins[0]=*",
                "ycwl.framework.web.allow-credentials=true").run(context -> assertThat(context).hasFailed());
    }

    @Test
    void webWithoutValidationApiStillHasTheStandardExceptionHandler() throws Exception {
        // 重新加载框架类型，避免父加载器已加载 Validation API 导致假阳性。
        var isolated = new OverridingClassLoader(new FilteredClassLoader("jakarta.validation")) {
            @Override
            protected boolean isEligibleForOverriding(String name) {
                return name.startsWith("com.ycwlsoft.framework.exception.")
                        || name.startsWith("com.ycwlsoft.framework.config.FrameworkWebAutoConfiguration");
            }
        };
        Class<?> isolatedAdvice = isolated.loadClass(GlobalException.class.getName());
        assertThat(isolatedAdvice.getClassLoader()).isSameAs(isolated);
        assertThatCode(() -> new org.springframework.web.method.annotation.ExceptionHandlerMethodResolver(isolatedAdvice))
                .doesNotThrowAnyException();
        new WebApplicationContextRunner().withClassLoader(isolated)
                .withConfiguration(AutoConfigurations.of(isolated.loadClass(FrameworkWebAutoConfiguration.class.getName())))
                .run(context -> {
            assertThat(context).hasNotFailed().hasBean("globalException");
            // 解析全部异常方法，覆盖 MVC 注册 advice 时的反射路径。
            assertThatCode(() -> new org.springframework.web.method.annotation.ExceptionHandlerMethodResolver(
                    context.getBean("globalException").getClass())).doesNotThrowAnyException();
        });
    }

    /** 直接运行已注册的过滤器，避免仅断言配置字段。 */
    private MockHttpServletResponse preflight(FilterRegistrationBean<?> registration, String origin) throws Exception {
        var request = new MockHttpServletRequest("OPTIONS", "/resource");
        request.addHeader("Origin", origin);
        request.addHeader("Access-Control-Request-Method", "POST");
        var response = new MockHttpServletResponse();
        ((CorsFilter) registration.getFilter()).doFilter(request, response, (req, res) -> { });
        return response;
    }
}
