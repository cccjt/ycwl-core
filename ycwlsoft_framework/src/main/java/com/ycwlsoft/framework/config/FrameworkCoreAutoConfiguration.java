package com.ycwlsoft.framework.config;

import java.time.Clock;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;

/** 跨模块共享 UTC 时钟，测试可注入固定时钟。 */
@AutoConfiguration
public class FrameworkCoreAutoConfiguration {
    /** 时间填充统一采用 UTC，避免依赖服务器默认时区。 */
    @Bean
    @ConditionalOnMissingBean(Clock.class)
    public Clock frameworkClock() { return Clock.systemUTC(); }
}
