package com.ycwlsoft.framework.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.json.JsonMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.ycwlsoft.framework.utils.RedisUtil;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.*;
import org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.cache.CacheManager;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.Jackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

/** Redis 可选装配：不依赖 Redisson，也不主动建立 Redis 连接。 */
@AutoConfiguration(after = RedisAutoConfiguration.class, beforeName = "org.springframework.boot.autoconfigure.cache.CacheAutoConfiguration")
@ConditionalOnClass({RedisTemplate.class, ObjectMapper.class, JavaTimeModule.class})
@ConditionalOnBean(RedisConnectionFactory.class)
@EnableConfigurationProperties(RedisFrameworkProperties.class)
@EnableCaching
public class RedisConfig {
    /** 独立的安全 JSON 映射器，不开启类名自动反序列化。 */
    public static ObjectMapper jsonMapper() {
        return JsonMapper.builder().addModule(new JavaTimeModule())
                .annotationIntrospector(new RedisJsonAnnotationIntrospector())
                .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS).build();
    }

    /** 通用读取返回 Map/List，业务实体由调用方显式指定类型。 */
    public static Jackson2JsonRedisSerializer<Object> jsonSerializer() {
        return new Jackson2JsonRedisSerializer<>(jsonMapper(), Object.class);
    }

    /** 框架使用独立名称，避免误用 Boot 默认 JDK 序列化模板。 */
    @Bean("frameworkRedisTemplate")
    @ConditionalOnMissingBean(name = "frameworkRedisTemplate")
    public RedisTemplate<String, Object> frameworkRedisTemplate(RedisConnectionFactory factory) {
        var template = new RedisTemplate<String, Object>();
        template.setConnectionFactory(factory);
        template.setKeySerializer(new StringRedisSerializer());
        template.setHashKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(jsonSerializer());
        template.setHashValueSerializer(jsonSerializer());
        return template;
    }

    /** 通过构造注入提供有命名空间、默认 TTL 的统一助手。 */
    @Bean
    @ConditionalOnMissingBean
    public RedisUtil redisUtil(@Qualifier("frameworkRedisTemplate") RedisTemplate<String, Object> template,
                               RedisFrameworkProperties properties) {
        return new RedisUtil(template, properties);
    }

    /** 缓存默认值沿用统一 Redis 约定。 */
    @Bean
    @ConditionalOnMissingBean(CacheManager.class)
    public MyCacheManager cacheManager(RedisConnectionFactory factory, RedisFrameworkProperties properties) {
        return new MyCacheManager(factory, properties);
    }
}
