package com.ycwlsoft.framework.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.EnvironmentAware;
import org.springframework.core.env.Environment;
import org.springframework.util.Assert;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;

/** Redis 统一命名空间与过期约定，地址沿用 spring.data.redis。 */
@ConfigurationProperties("ycwl.framework.redis")
public class RedisFrameworkProperties implements EnvironmentAware {
    private String namespace;
    private String defaultNamespace = "application:default";
    private Duration defaultTtl = Duration.ofMinutes(30);
    private Map<String, Class<?>> cacheValueTypes = new LinkedHashMap<>();

    /** 未显式设置时，由应用名和当前环境组成命名空间。 */
    @Override public void setEnvironment(Environment environment) {
        String[] profiles = environment.getActiveProfiles();
        defaultNamespace = environment.getProperty("spring.application.name", "application") + ":"
                + (profiles.length == 0 ? "default" : String.join(",", profiles));
    }

    /** 显式值和环境推导值共用校验，防止 SCAN 的前缀包含通配符。 */
    public String getNamespace() { return validateNamespace(namespace == null ? defaultNamespace : namespace); }

    /** 设置独立应用/环境的前缀，禁止空值与 Redis 通配符。 */
    public void setNamespace(String namespace) {
        this.namespace = validateNamespace(namespace);
    }

    /** 统一校验最终选用的前缀；自定义命名空间可覆盖不适合用作键前缀的应用名。 */
    private static String validateNamespace(String namespace) {
        Assert.hasText(namespace, "Redis namespace 不能为空");
        Assert.isTrue(namespace.chars().noneMatch(character -> Character.isWhitespace(character)
                || "*?[]{}\\".indexOf(character) >= 0), "Redis namespace 不能含空白或通配符");
        String normalized = namespace.replaceAll(":+$", "");
        Assert.hasText(normalized, "Redis namespace 不能为空");
        return normalized;
    }

    /** 返回默认 TTL。 */
    public Duration getDefaultTtl() { return defaultTtl; }

    /** 每个 Spring Cache 名称对应唯一可信值类型，名称不含 #TTL 后缀。 */
    public Map<String, Class<?>> getCacheValueTypes() { return cacheValueTypes; }

    /** 显式声明缓存类型，禁止由存储内容决定 Java 类型。 */
    public void setCacheValueTypes(Map<String, Class<?>> cacheValueTypes) {
        Assert.notNull(cacheValueTypes, "缓存值类型配置不能为空");
        this.cacheValueTypes = new LinkedHashMap<>(cacheValueTypes);
    }

    /** 默认缓存必须过期，永久写入使用显式 API。 */
    public void setDefaultTtl(Duration defaultTtl) {
        requireTtl(defaultTtl);
        this.defaultTtl = defaultTtl;
    }

    /** 为逻辑键统一添加环境前缀。 */
    public String key(String key) {
        Assert.hasText(key, "Redis key 不能为空");
        return getNamespace() + ":" + key;
    }

    /** Redis 毫秒精度的有效 TTL 校验。 */
    public static void requireTtl(Duration ttl) {
        Assert.notNull(ttl, "Redis TTL 不能为空");
        Assert.isTrue(!ttl.isNegative() && ttl.toMillis() > 0, "Redis TTL 必须至少为 1 毫秒");
    }
}
