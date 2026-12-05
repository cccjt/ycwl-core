package com.ycwlsoft.framework.config;

import com.ycwlsoft.framework.logging.MdcTaskDecorator;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.task.TaskExecutionAutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.core.task.TaskDecorator;
import org.springframework.scheduling.annotation.EnableAsync;

/** 使用 Boot 管理的执行器和生命周期，支持原生线程池及 Java 21 虚拟线程。 */
@AutoConfiguration(before = TaskExecutionAutoConfiguration.class)
@EnableAsync
public class FrameworkAsyncAutoConfiguration {
    /** Boot 的执行器构造器自动应用此装饰器。 */
    @Bean
    @ConditionalOnMissingBean(TaskDecorator.class)
    public TaskDecorator frameworkTaskDecorator() { return new MdcTaskDecorator(); }
}
