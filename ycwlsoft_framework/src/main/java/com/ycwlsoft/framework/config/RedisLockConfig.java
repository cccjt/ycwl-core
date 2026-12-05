package com.ycwlsoft.framework.config;

import com.ycwlsoft.framework.redislock.RedisLockAspect;
import org.aspectj.lang.annotation.Aspect;
import org.redisson.api.RedissonClient;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

/** 锁独立装配，普通 Redis 使用方无需安装 Redisson。 */
@AutoConfiguration(afterName = {"org.redisson.spring.starter.RedissonAutoConfigurationV2", "org.springframework.boot.autoconfigure.aop.AopAutoConfiguration"})
@ConditionalOnClass({RedissonClient.class, Aspect.class})
@ConditionalOnBean(RedissonClient.class)
@EnableConfigurationProperties(RedisFrameworkProperties.class)
public class RedisLockConfig {
    /** 注册统一分布式锁切面。 */
    @Bean
    @ConditionalOnMissingBean
    public RedisLockAspect redisLockAspect(RedissonClient client, RedisFrameworkProperties properties) {
        return new RedisLockAspect(client, properties);
    }
}
