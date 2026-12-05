package com.ycwlsoft.framework.config;

import com.fasterxml.jackson.annotation.JsonTypeInfo;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.cache.RedisCache;
import org.springframework.data.redis.connection.RedisConnection;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStringCommands;
import org.springframework.data.redis.serializer.SerializationException;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class RedisTypedCacheTest {
    @Test void configuredDtoSurvivesRealCachePutAndGet() {
        var factory = mock(RedisConnectionFactory.class);
        var connection = mock(RedisConnection.class);
        var commands = mock(RedisStringCommands.class);
        var stored = new AtomicReference<byte[]>();
        when(factory.getConnection()).thenReturn(connection);
        when(connection.stringCommands()).thenReturn(commands);
        when(commands.set(any(), any(), any(), any())).thenAnswer(call -> { stored.set(call.getArgument(1)); return true; });
        when(commands.get(any())).thenAnswer(call -> stored.get());
        var properties = new RedisFrameworkProperties();
        properties.setCacheValueTypes(Map.of("items", Item.class));
        var manager = new MyCacheManager(factory, properties);
        manager.afterPropertiesSet();
        var cache = manager.getCache("items#60");
        cache.put("one", new Item(7L, "example"));
        assertThat(cache.get("one", Item.class)).isEqualTo(new Item(7L, "example"));
        assertThat(new String(stored.get(), StandardCharsets.UTF_8)).doesNotContain("@class");
    }

    @Test void unknownCacheTypeAndWrongValueTypeFailBeforeStorage() {
        var properties = new RedisFrameworkProperties();
        properties.setCacheValueTypes(Map.of("items", Item.class));
        var manager = new MyCacheManager(mock(RedisConnectionFactory.class), properties);
        manager.afterPropertiesSet();
        assertThatThrownBy(() -> manager.getCache("unknown")).isInstanceOf(IllegalArgumentException.class);
        var cache = manager.getCache("items");
        assertThatThrownBy(() -> cache.put("one", "wrong type")).isInstanceOf(SerializationException.class);
    }

    @Test void payloadCannotSelectUnapprovedClassEvenOnAnnotatedDto() {
        var properties = new RedisFrameworkProperties();
        properties.setCacheValueTypes(Map.of("items", Item.class));
        var manager = new MyCacheManager(mock(RedisConnectionFactory.class), properties);
        manager.afterPropertiesSet();
        var cache = (RedisCache) manager.getCache("items");
        var serialization = cache.getCacheConfiguration().getValueSerializationPair();
        byte[] hostile = "{\"@class\":\"java.lang.Runtime\",\"id\":7,\"label\":\"example\"}".getBytes(StandardCharsets.UTF_8);
        assertThatThrownBy(() -> serialization.read(ByteBuffer.wrap(hostile))).isInstanceOf(SerializationException.class);
    }

    @Test @SuppressWarnings("unchecked") void cacheClearUsesScanInsteadOfBlockingKeys() {
        var factory = mock(RedisConnectionFactory.class);
        var connection = mock(RedisConnection.class);
        org.springframework.data.redis.core.Cursor<byte[]> cursor = mock(org.springframework.data.redis.core.Cursor.class);
        when(factory.getConnection()).thenReturn(connection);
        when(connection.scan(any(org.springframework.data.redis.core.ScanOptions.class))).thenReturn(cursor);
        when(cursor.hasNext()).thenReturn(false);
        var properties = new RedisFrameworkProperties();
        properties.setCacheValueTypes(Map.of("items", Item.class));
        var manager = new MyCacheManager(factory, properties);
        manager.afterPropertiesSet();
        manager.getCache("items").clear();
        verify(connection).scan(any(org.springframework.data.redis.core.ScanOptions.class));
        verify(connection, never()).keys(any());
    }

    @Test void cacheRetainsIgnoreAndPropertyAnnotationsWhileDisablingPolymorphism() {
        var serializer = new RedisCacheValueSerializer(SecretValue.class);
        String json = new String(serializer.serialize(new SecretValue("visible", "sensitive-secret")), StandardCharsets.UTF_8);
        assertThat(json).contains("\"display_name\":\"visible\"").doesNotContain("secret", "sensitive-secret");
    }

    @JsonTypeInfo(use = JsonTypeInfo.Id.CLASS)
    record Item(Long id, String label) { }
    record SecretValue(@com.fasterxml.jackson.annotation.JsonProperty("display_name") String displayName,
                       @com.fasterxml.jackson.annotation.JsonIgnore String secret) { }
}
