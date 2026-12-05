package com.ycwlsoft.framework.config;

import org.springframework.data.redis.serializer.Jackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializer;
import org.springframework.data.redis.serializer.SerializationException;
import org.springframework.util.Assert;

/** 每个缓存绑定一个可信值类型，存储内容和 Jackson 多态注解均不能更改该类型。 */
public final class RedisCacheValueSerializer implements RedisSerializer<Object> {
    private final Class<?> valueType;
    private final Jackson2JsonRedisSerializer<Object> delegate;

    /** 类型仅来自可信应用配置；普通 Jackson 字段注解有效，但不允许注解多态。 */
    public RedisCacheValueSerializer(Class<?> valueType) {
        Assert.notNull(valueType, "缓存值类型不能为空");
        Assert.isTrue(valueType != Object.class && valueType != Class.class && !valueType.isPrimitive(),
                "缓存必须声明具体 DTO、包装类型或明确的 JSON 集合类型");
        this.valueType = valueType;
        var mapper = RedisConfig.jsonMapper();
        delegate = new Jackson2JsonRedisSerializer<>(mapper, mapper.constructType(valueType));
    }

    /** 写入时校验类型，避免留下下次读取才发现的错误缓存。 */
    @Override public byte[] serialize(Object value) throws SerializationException {
        if (value != null && !valueType.isInstance(value)) {
            throw new SerializationException("缓存值必须为配置类型：" + valueType.getName());
        }
        return delegate.serialize(value);
    }

    /** 仅按配置类型读取，未知 JSON 属性（包括类型元数据）会被拒绝。 */
    @Override public Object deserialize(byte[] bytes) throws SerializationException {
        return delegate.deserialize(bytes);
    }
}
