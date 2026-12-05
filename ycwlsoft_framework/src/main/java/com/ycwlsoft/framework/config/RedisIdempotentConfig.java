package com.ycwlsoft.framework.config;

import com.ycwlsoft.framework.idempotent.IdempotentAspect;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.data.redis.core.StringRedisTemplate;

/** 重复提交防护仅依赖 Spring Data Redis，不要求 Redisson。 */
@AutoConfiguration(after = RedisConfig.class, afterName = "org.springframework.boot.autoconfigure.aop.AopAutoConfiguration")
@ConditionalOnClass({StringRedisTemplate.class, Aspect.class})
@ConditionalOnBean(StringRedisTemplate.class)
@EnableConfigurationProperties(RedisFrameworkProperties.class)
public class RedisIdempotentConfig {
    /** 注册要求显式业务键的防重复提交切面。 */
    @Bean
    @ConditionalOnMissingBean
    public IdempotentAspect idempotentAspect(StringRedisTemplate template, RedisFrameworkProperties properties) {
        return new IdempotentAspect(template, properties);
    }
}
