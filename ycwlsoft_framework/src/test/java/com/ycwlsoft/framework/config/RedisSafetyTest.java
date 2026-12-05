package com.ycwlsoft.framework.config;

import com.ycwlsoft.framework.utils.RedisUtil;
import com.ycwlsoft.framework.utils.SpelUtil;
import org.junit.jupiter.api.Test;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.data.redis.core.Cursor;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class RedisSafetyTest {
    @Test void untrustedTypeMetadataRemainsPlainData() {
        var serializer = RedisConfig.jsonSerializer();
        Object result = serializer.deserialize("{\"@type\":\"java.lang.Runtime\",\"@class\":\"java.lang.Runtime\",\"value\":1}".getBytes(StandardCharsets.UTF_8));
        assertThat(result).isInstanceOf(Map.class);
        assertThat(((Map<?, ?>) result).containsKey("@type")).isTrue();
    }

    @Test @SuppressWarnings("unchecked") void writesUseDefaultTtlAndNamespace() {
        RedisTemplate<String, Object> template = mock(RedisTemplate.class);
        ValueOperations<String, Object> values = mock(ValueOperations.class);
        when(template.opsForValue()).thenReturn(values);
        var util = new RedisUtil(template, new RedisFrameworkProperties());
        util.setCacheObject("item:1", Map.of("id", 1));
        verify(values).set("application:default:item:1", Map.of("id", 1), Duration.ofMinutes(30));
        assertThatThrownBy(() -> util.setCacheObject("item", "value", Duration.ZERO)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test @SuppressWarnings("unchecked") void explicitTypeReadReconstructsDtoWithoutPayloadClassNames() {
        RedisTemplate<String, Object> template = mock(RedisTemplate.class);
        ValueOperations<String, Object> values = mock(ValueOperations.class);
        when(template.opsForValue()).thenReturn(values);
        when(values.get("application:default:item:1")).thenReturn(Map.of("id", 7, "label", "example"));
        var util = new RedisUtil(template, new RedisFrameworkProperties());
        assertThat(util.getCacheObject("item:1", Item.class)).isEqualTo(new Item(7L, "example"));
    }

    @Test @SuppressWarnings("unchecked") void typedRedisReadCannotSelectAnnotatedSubtype() {
        RedisTemplate<String, Object> template = mock(RedisTemplate.class);
        ValueOperations<String, Object> values = mock(ValueOperations.class);
        when(template.opsForValue()).thenReturn(values);
        when(values.get("application:default:item:1")).thenReturn(Map.of(
                "@class", UnexpectedValue.class.getName(), "value", "injected"));
        var util = new RedisUtil(template, new RedisFrameworkProperties());
        assertThatThrownBy(() -> util.getCacheObject("item:1", PolymorphicValue.class))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test void propertyAnnotationCannotSelectPayloadSubtype() {
        var value = Map.of("item", Map.of("@class", PlainChild.class.getName(), "value", "injected"));
        assertThatThrownBy(() -> RedisConfig.jsonMapper().convertValue(value, PropertyEnvelope.class))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test void collectionContentAnnotationCannotSelectPayloadSubtype() {
        var value = Map.of("items", java.util.List.of(Map.of("@class", PlainChild.class.getName(), "value", "injected")));
        assertThatThrownBy(() -> RedisConfig.jsonMapper().convertValue(value, CollectionEnvelope.class))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test void spelSupportsIndexedArgumentsAndRejectsMissingExpression() throws Exception {
        var method = RedisSafetyTest.class.getDeclaredMethod("argument", String.class);
        assertThat(SpelUtil.parse(this, "#p0", method, new Object[]{"42"})).isEqualTo("42");
        assertThatThrownBy(() -> SpelUtil.parse(this, " ", method, new Object[]{"42"})).isInstanceOf(IllegalArgumentException.class);
    }

    @Test @SuppressWarnings("unchecked") void scanClosesCursorAndReturnsLogicalKeys() {
        RedisTemplate<String, Object> template = mock(RedisTemplate.class);
        Cursor<String> cursor = mock(Cursor.class);
        when(template.scan(any(ScanOptions.class))).thenReturn(cursor);
        when(cursor.hasNext()).thenReturn(true, false);
        when(cursor.next()).thenReturn("application:default:item:1");
        var util = new RedisUtil(template, new RedisFrameworkProperties());
        assertThat(util.keys("item:*")).containsExactly("item:1");
        verify(cursor).close();
        verify(template, never()).keys(anyString());
    }

    @Test @SuppressWarnings("unchecked") void generatedNamespaceCannotWidenPrefixDeletion() {
        RedisTemplate<String, Object> template = mock(RedisTemplate.class);
        var properties = new RedisFrameworkProperties();
        properties.setEnvironment(new org.springframework.mock.env.MockEnvironment()
                .withProperty("spring.application.name", "orders*"));
        var util = new RedisUtil(template, properties);
        assertThatThrownBy(() -> util.deleteKeyByPrefix("item")).isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(template);
    }

    @Test void cacheManagerHonorsDefaultAndExplicitCacheTtl() {
        var properties = new RedisFrameworkProperties();
        properties.setDefaultTtl(Duration.ofMinutes(5));
        properties.setCacheValueTypes(Map.of("items", Map.class, "short", Map.class, "bad", Map.class));
        var manager = new MyCacheManager(mock(RedisConnectionFactory.class), properties);
        manager.afterPropertiesSet();
        var standard = (org.springframework.data.redis.cache.RedisCache) manager.getCache("items");
        var custom = (org.springframework.data.redis.cache.RedisCache) manager.getCache("short#10");
        assertThat(standard.getCacheConfiguration().getTtl()).isEqualTo(Duration.ofMinutes(5));
        assertThat(custom.getCacheConfiguration().getTtl()).isEqualTo(Duration.ofSeconds(10));
        assertThat(standard.getCacheConfiguration().getKeyPrefixFor("items")).isEqualTo("application:default:cache:items:");
        assertThatThrownBy(() -> manager.getCache("bad#0")).isInstanceOf(IllegalArgumentException.class);
    }

    void argument(String value) { }
    record Item(Long id, String label) { }

    @com.fasterxml.jackson.annotation.JsonTypeInfo(use = com.fasterxml.jackson.annotation.JsonTypeInfo.Id.CLASS)
    static class PolymorphicValue { public String value; }
    static class UnexpectedValue extends PolymorphicValue { }
    static class PlainValue { public String value; }
    static class PlainChild extends PlainValue { }
    static class PropertyEnvelope {
        @com.fasterxml.jackson.annotation.JsonTypeInfo(use = com.fasterxml.jackson.annotation.JsonTypeInfo.Id.CLASS)
        public PlainValue item;
    }
    static class CollectionEnvelope {
        @com.fasterxml.jackson.annotation.JsonTypeInfo(use = com.fasterxml.jackson.annotation.JsonTypeInfo.Id.CLASS)
        public java.util.List<PlainValue> items;
    }
}
