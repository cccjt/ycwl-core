package com.ycwlsoft.framework.config;

import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

/** 在日志系统初始化前提供统一默认值，应用环境参数仍可显式覆盖。 */
public final class FrameworkDefaultsEnvironmentPostProcessor implements EnvironmentPostProcessor, Ordered {
    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        environment.getPropertySources().addLast(new MapPropertySource("ycwlFrameworkDefaults", Map.of(
                "logging.structured.format.console", "logstash",
                "logging.structured.format.file", "logstash",
                "spring.task.execution.thread-name-prefix", "application-task-",
                "spring.task.execution.pool.core-size", "4",
                "spring.task.execution.pool.max-size", "16",
                "spring.task.execution.pool.queue-capacity", "200",
                "spring.task.execution.shutdown.await-termination", "true",
                "spring.task.execution.shutdown.await-termination-period", "30s")));
    }

    /** 配置文件加载完成后再补最低优先级默认值。 */
    @Override
    public int getOrder() { return Ordered.LOWEST_PRECEDENCE; }
}
