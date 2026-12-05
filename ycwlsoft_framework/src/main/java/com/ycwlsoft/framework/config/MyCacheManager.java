package com.ycwlsoft.framework.config;

import org.springframework.data.redis.cache.*;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.util.Assert;
import java.time.Duration;

/** 统一 JSON、命名空间与 TTL；支持缓存名 name#秒数。 */
public class MyCacheManager extends RedisCacheManager {
    private final RedisFrameworkProperties properties;
    /** 使用 SCAN 清理缓存，避免 Redis KEYS 阻塞。 */
    public MyCacheManager(RedisConnectionFactory factory, RedisFrameworkProperties properties) {
        super(RedisCacheWriter.nonLockingRedisCacheWriter(factory, BatchStrategies.scan(1000)),
                RedisCacheConfiguration.defaultCacheConfig()
                        .disableCachingNullValues()
                        .entryTtl(properties.getDefaultTtl())
                        .computePrefixWith(name -> properties.key("cache:" + name + ":"))
                        .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(RedisConfig.jsonSerializer())));
        this.properties = properties;
    }

    /** 每个缓存只能声明一个正数 TTL，不接受隐式永久缓存。 */
    @Override protected RedisCache createRedisCache(String name, RedisCacheConfiguration configuration) {
        String[] parts = name.split("#", -1);
        Assert.isTrue(parts.length <= 2 && !parts[0].isBlank(), "缓存名格式应为 name 或 name#秒数");
        Class<?> valueType = properties.getCacheValueTypes().get(parts[0]);
        Assert.notNull(valueType, "必须通过 ycwl.framework.redis.cache-value-types 声明缓存 " + parts[0] + " 的值类型");
        Assert.notNull(configuration, "缓存配置不能为空");
        configuration = configuration.serializeValuesWith(RedisSerializationContext.SerializationPair
                .fromSerializer(new RedisCacheValueSerializer(valueType)));
        if (parts.length == 2) {
            Duration ttl = Duration.ofSeconds(Long.parseLong(parts[1]));
            RedisFrameworkProperties.requireTtl(ttl);
            configuration = configuration.entryTtl(ttl);
        }
        // 保留完整名称，防止不同 TTL 的缓存声明共用一组键。
        return super.createRedisCache(name, configuration);
    }
}
