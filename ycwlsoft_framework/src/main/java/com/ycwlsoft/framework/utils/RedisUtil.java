package com.ycwlsoft.framework.utils;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ycwlsoft.framework.config.RedisConfig;
import com.ycwlsoft.framework.config.RedisFrameworkProperties;
import org.springframework.data.redis.core.*;
import org.springframework.util.Assert;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.function.Consumer;

/** 注入使用的 Redis 助手；所有逻辑键自动加命名空间，写入默认过期。 */
public class RedisUtil {
    private final RedisTemplate<String, Object> template;
    private final RedisFrameworkProperties properties;
    private final ObjectMapper mapper = RedisConfig.jsonMapper();

    /** 由自动装配注入，不静态持有 Spring 容器或 RedisTemplate。 */
    public RedisUtil(RedisTemplate<String, Object> template, RedisFrameworkProperties properties) {
        this.template = template;
        this.properties = properties;
    }

    /** 按默认 TTL 缓存对象。 */
    public void setCacheObject(String key, Object value) { setCacheObject(key, value, properties.getDefaultTtl()); }

    /** 使用显式正数 TTL 缓存对象。 */
    public void setCacheObject(String key, Object value, Duration ttl) {
        RedisFrameworkProperties.requireTtl(ttl);
        template.opsForValue().set(properties.key(key), value, ttl);
    }

    /** 使用秒数指定 TTL。 */
    public void setCacheObject(String key, Object value, long seconds) { setCacheObject(key, value, Duration.ofSeconds(seconds)); }

    /** 使用时间单位指定 TTL。 */
    public void setCacheObject(String key, Object value, long timeout, TimeUnit unit) {
        setCacheObject(key, value, Duration.ofNanos(unit.toNanos(timeout)));
    }

    /** 仅此显式入口允许永久对象；应由业务明确负责清理。 */
    public void setPersistentObject(String key, Object value) { template.opsForValue().set(properties.key(key), value); }

    /** 通用读取只返回 JSON 数据结构，不根据缓存中的类名创建对象。 */
    public Object getCacheObject(String key) { return template.opsForValue().get(properties.key(key)); }

    /** 调用方显式指定可信的实体类型。 */
    public <T> T getCacheObject(String key, Class<T> type) { return mapper.convertValue(getCacheObject(key), type); }

    /** 嵌套集合等泛型由调用方显式指定。 */
    public <T> T getCacheObject(String key, TypeReference<T> type) { return mapper.convertValue(getCacheObject(key), type); }

    /** 设置正数过期时间。 */
    public boolean expire(String key, Duration ttl) {
        RedisFrameworkProperties.requireTtl(ttl);
        return Boolean.TRUE.equals(template.expire(properties.key(key), ttl));
    }

    /** 以秒设置过期时间。 */
    public boolean expire(String key, long seconds) { return expire(key, Duration.ofSeconds(seconds)); }

    /** 保留 Redis 的 -1 永久、-2 不存在语义，单位为秒。 */
    public long getExpire(String key) { return Objects.requireNonNull(template.getExpire(properties.key(key)), "Redis 未返回 TTL"); }

    /** 判断命名空间内的键是否存在。 */
    public boolean hasKey(String key) { return Boolean.TRUE.equals(template.hasKey(properties.key(key))); }

    /** 删除单个逻辑键。 */
    public boolean deleteObject(String key) { return Boolean.TRUE.equals(template.delete(properties.key(key))); }

    /** 删除指定逻辑键集合，不执行全库查询。 */
    public boolean deleteObject(Collection<String> keys) {
        if (keys.isEmpty()) return false;
        return Optional.ofNullable(template.delete(keys.stream().map(properties::key).toList())).orElse(0L) > 0;
    }

    /** 流式扫描并删除字面前缀的键，不一次性加载全部结果。 */
    public void deleteKeyByPrefix(String prefix) {
        Assert.hasText(prefix, "删除前缀不能为空");
        String escaped = prefix.replace("\\", "\\\\").replace("*", "\\*").replace("?", "\\?")
                .replace("[", "\\[").replace("]", "\\]");
        try (Cursor<String> cursor = template.scan(ScanOptions.scanOptions().match(properties.key(escaped + "*")).count(1000).build())) {
            while (cursor.hasNext()) template.delete(cursor.next());
        }
    }

    /** SCAN 返回去掉命名空间的逻辑键；大量键请使用专门的流式业务处理。 */
    public Set<String> keys(String pattern) {
        Set<String> keys = new LinkedHashSet<>();
        int prefixLength = properties.getNamespace().length() + 1;
        try (Cursor<String> cursor = template.scan(ScanOptions.scanOptions().match(properties.key(pattern)).count(1000).build())) {
            while (cursor.hasNext()) keys.add(cursor.next().substring(prefixLength));
        }
        return keys;
    }

    /** 列表追加与刷新默认 TTL 在同一事务执行，空集合不写入。 */
    public void setCacheList(String key, List<?> values) {
        if (!values.isEmpty()) writeCollection(key, ops -> ops.opsForList().rightPushAll(properties.key(key), values.toArray()));
    }

    /** 读取 JSON 列表；需要实体时使用显式元素类型重载。 */
    public List<Object> getCacheList(String key) {
        return Optional.ofNullable(template.opsForList().range(properties.key(key), 0, -1)).orElseGet(List::of);
    }

    /** 读取列表并转换为指定实体类型。 */
    public <T> List<T> getCacheList(String key, Class<T> type) {
        return getCacheList(key).stream().map(value -> mapper.convertValue(value, type)).toList();
    }

    /** 集合添加与刷新默认 TTL 原子执行，不暴露可绕过过期策略的 BoundOperations。 */
    public void setCacheSet(String key, Set<?> values) {
        if (!values.isEmpty()) writeCollection(key, ops -> ops.opsForSet().add(properties.key(key), values.toArray()));
    }

    /** 读取 JSON 集合。 */
    public Set<Object> getCacheSet(String key) {
        return Optional.ofNullable(template.opsForSet().members(properties.key(key))).orElseGet(Set::of);
    }

    /** 批量写 Hash，并刷新默认 TTL。 */
    public void setCacheMap(String key, Map<String, ?> values) {
        if (!values.isEmpty()) writeCollection(key, ops -> ops.opsForHash().putAll(properties.key(key), values));
    }

    /** 返回 Hash 的 JSON 数据结构。 */
    public Map<String, Object> getCacheMap(String key) { return template.<String, Object>opsForHash().entries(properties.key(key)); }

    /** 写单个 Hash 字段并刷新默认 TTL。 */
    public void setCacheMapValue(String key, String field, Object value) {
        writeCollection(key, ops -> ops.opsForHash().put(properties.key(key), field, value));
    }

    /** 读取单个 Hash 字段。 */
    public Object getCacheMapValue(String key, String field) { return template.opsForHash().get(properties.key(key), field); }

    /** 显式类型的 Hash 字段读取。 */
    public <T> T getCacheMapValue(String key, String field, Class<T> type) { return mapper.convertValue(getCacheMapValue(key, field), type); }

    /** 按传入字段顺序批量读取 Hash。 */
    public List<Object> getMultiCacheMapValue(String key, Collection<String> fields) {
        return template.<String, Object>opsForHash().multiGet(properties.key(key), fields);
    }

    /** 删除单个 Hash 字段。 */
    public boolean deleteCacheMapValue(String key, String field) { return template.opsForHash().delete(properties.key(key), field) > 0; }

    /** 通道同样隔离应用与环境。 */
    public void publish(String channel, Object message) { template.convertAndSend(properties.key(channel), message); }

    /** 原子 SET NX + TTL；仅是条件写入，不是可释放的分布式锁。 */
    public boolean setIfAbsent(String key, Object value, Duration ttl) {
        RedisFrameworkProperties.requireTtl(ttl);
        return Boolean.TRUE.equals(template.opsForValue().setIfAbsent(properties.key(key), value, ttl));
    }

    /** 保证集合写入不会因客户端中断而留下未设置 TTL 的新键。 */
    private void writeCollection(String key, Consumer<RedisOperations<String, Object>> writer) {
        String physicalKey = properties.key(key);
        template.execute(new SessionCallback<List<Object>>() {
            @Override @SuppressWarnings("unchecked")
            public <K, V> List<Object> execute(RedisOperations<K, V> operations) {
                var ops = (RedisOperations<String, Object>) operations;
                ops.multi();
                try {
                    writer.accept(ops);
                    ops.expire(physicalKey, properties.getDefaultTtl());
                } catch (RuntimeException exception) {
                    ops.discard();
                    throw exception;
                }
                return ops.exec();
            }
        });
    }
}
