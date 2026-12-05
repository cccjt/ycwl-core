package com.ycwlsoft.framework.config;

import com.ycwlsoft.framework.utils.RedisUtil;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class RedisAutoConfigurationTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(RedisConfig.class, RedisLockConfig.class, RedisIdempotentConfig.class));

    @Test void noRedisConnectionFactoryDoesNotCreateRedisBeans() {
        runner.run(context -> assertThat(context).doesNotHaveBean(RedisUtil.class));
    }

    @Test void redissonProvidesFactoryBeforeFrameworkRedisConditionsAreEvaluated() {
        runner.withConfiguration(AutoConfigurations.of(
                        org.redisson.spring.starter.RedissonAutoConfigurationV2.class,
                        org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration.class))
                .withBean(org.redisson.api.RedissonClient.class, () -> mock(org.redisson.api.RedissonClient.class))
                .run(context -> {
                    assertThat(context).hasNotFailed().hasSingleBean(RedisUtil.class);
                    assertThat(context.getBean(RedisConnectionFactory.class))
                            .isInstanceOf(org.redisson.spring.data.connection.RedissonConnectionFactory.class);
                    assertThat(context).hasBean("redisLockAspect").hasBean("idempotentAspect");
                });
    }

    @Test void ordinaryRedisDoesNotRequireRedissonAndDerivesNamespace() {
        runner.withClassLoader(new FilteredClassLoader("org.redisson"))
                .withPropertyValues("spring.application.name=orders", "spring.profiles.active=test", "ycwl.framework.redis.default-ttl=5m",
                        "ycwl.framework.redis.cache-value-types.items=java.lang.Long")
                .withBean(RedisConnectionFactory.class, () -> mock(RedisConnectionFactory.class))
                .run(context -> {
                    assertThat(context).hasNotFailed().hasSingleBean(RedisUtil.class);
                    assertThat(context.getBean(RedisFrameworkProperties.class).key("item:1")).isEqualTo("orders:test:item:1");
                    assertThat(context.getBean(RedisFrameworkProperties.class).getDefaultTtl()).isEqualTo(java.time.Duration.ofMinutes(5));
                    assertThat(context.getBean(RedisFrameworkProperties.class).getCacheValueTypes()).containsEntry("items", Long.class);
                    assertThat(context).doesNotHaveBean("redisLockAspect");
                });
    }
}
