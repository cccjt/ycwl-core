package com.ycwlsoft.framework.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ycwlsoft.framework.exception.GlobalException;
import java.time.Clock;
import java.time.ZoneOffset;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.slf4j.MDC;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.task.TaskExecutionAutoConfiguration;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.boot.test.context.runner.WebApplicationContextRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.task.AsyncTaskExecutor;

import static org.assertj.core.api.Assertions.assertThat;

/** 从正式自动装配清单发现配置，验证按需接入和真正的 Boot 执行器。 */
class FrameworkAutoConfigurationTest {
    @AfterEach void clearMdc() { MDC.clear(); }

    @Test void coreApplicationStartsWithoutWebJsonRedisOrDatabaseClasses() {
        new ApplicationContextRunner()
                .withClassLoader(new FilteredClassLoader("org.springframework.web", "jakarta.servlet",
                        "com.fasterxml.jackson", "org.springframework.data.redis", "org.redisson",
                        "org.apache.ibatis", "com.baomidou.mybatisplus", "org.springframework.jdbc", "com.zaxxer.hikari"))
                .withUserConfiguration(MinimalApplication.class)
                .run(context -> {
                    assertThat(context).hasNotFailed().hasSingleBean(Clock.class);
                    assertThat(context.getBean(Clock.class).getZone()).isEqualTo(ZoneOffset.UTC);
                    assertThat(context).doesNotHaveBean("frameworkRedisTemplate");
                    assertThat(context).doesNotHaveBean("mybatisPlusInterceptor");
                });
    }

    @Test void webApplicationStartsWithoutRedisAndDatabase() {
        new WebApplicationContextRunner()
                .withClassLoader(new FilteredClassLoader("org.springframework.data.redis", "org.redisson",
                        "org.apache.ibatis", "com.baomidou.mybatisplus", "org.springframework.jdbc", "com.zaxxer.hikari"))
                .withUserConfiguration(MinimalApplication.class)
                .run(context -> {
                    assertThat(context).hasNotFailed().hasSingleBean(GlobalException.class).hasSingleBean(ObjectMapper.class);
                    assertThat(context).hasBean("frameworkRequestLoggingFilter");
                    assertThat(context).doesNotHaveBean("frameworkRedisTemplate");
                });
    }

    @Test void bootExecutorPropagatesMdcWithPlatformAndVirtualThreads() {
        for (boolean virtual : new boolean[] {false, true}) {
            new ApplicationContextRunner()
                    .withConfiguration(AutoConfigurations.of(FrameworkAsyncAutoConfiguration.class,
                            TaskExecutionAutoConfiguration.class))
                    .withPropertyValues("spring.threads.virtual.enabled=" + virtual)
                    .run(context -> {
                        MDC.put("requestId", "request-test");
                        var executor = context.getBean("applicationTaskExecutor", AsyncTaskExecutor.class);
                        var result = executor.submit(() -> {
                            assertThat(Thread.currentThread().isVirtual()).isEqualTo(virtual);
                            return MDC.get("requestId");
                        });
                        assertThat(result.get(3, TimeUnit.SECONDS)).isEqualTo("request-test");
                    });
        }
    }

    @Test void springApplicationLoadsDefaultsAndImportsWithoutComponentScan() {
        var app = new SpringApplication(MinimalApplication.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setDefaultProperties(Map.of("spring.main.banner-mode", "off",
                "spring.autoconfigure.exclude", String.join(",",
                        "org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration",
                        "org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration",
                        "org.redisson.spring.starter.RedissonAutoConfigurationV2")));
        try (var context = app.run()) {
            assertThat(context.getBean(Clock.class).getZone()).isEqualTo(ZoneOffset.UTC);
            assertThat(context.getEnvironment().getProperty("logging.structured.format.console")).isEqualTo("logstash");
            assertThat(context.getEnvironment().getProperty("spring.task.execution.pool.queue-capacity")).isEqualTo("200");
            assertThat(context.containsBean("frameworkRedisTemplate")).isFalse();
        }
    }

    /** 不扫描框架包，确保接入来自 jar 中的自动装配清单。 */
    @Configuration(proxyBeanMethods = false)
    @EnableAutoConfiguration
    static class MinimalApplication { }
}
