package com.ycwlsoft.framework.idempotent;

import com.ycwlsoft.framework.config.RedisFrameworkProperties;
import com.ycwlsoft.framework.exception.ServiceException;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.reflect.MethodSignature;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import java.time.Duration;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class IdempotentAspectTest {
    final StringRedisTemplate template = mock(StringRedisTemplate.class);
    @SuppressWarnings("unchecked") final ValueOperations<String, String> values = mock(ValueOperations.class);
    final IdempotentAspect aspect = new IdempotentAspect(template, new RedisFrameworkProperties());

    JoinPoint point(String name, String token) throws Exception {
        var point = mock(JoinPoint.class);
        var signature = mock(MethodSignature.class);
        when(signature.getMethod()).thenReturn(Fixture.class.getDeclaredMethod(name, String.class));
        when(point.getSignature()).thenReturn(signature);
        when(point.getTarget()).thenReturn(new Fixture());
        when(point.getArgs()).thenReturn(new Object[]{token});
        when(template.opsForValue()).thenReturn(values);
        return point;
    }

    @Test void requiresExplicitNonemptyKeyBeforeWritingRedis() throws Exception {
        var point = point("missing", "secret");
        assertThatThrownBy(() -> aspect.beforePointCut(point)).isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(values);
    }

    @Test void rejectsEmptyResolvedKeyAndNonpositiveTtl() throws Exception {
        var empty = point("normal", " ");
        assertThatThrownBy(() -> aspect.beforePointCut(empty)).isInstanceOf(IllegalArgumentException.class);
        var invalid = point("invalid", "secret");
        assertThatThrownBy(() -> aspect.beforePointCut(invalid)).isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(values);
    }

    @Test void hashesTokenAndUsesAtomicTtlForDuplicateDetection() throws Exception {
        var point = point("normal", "sensitive-token");
        when(values.setIfAbsent(anyString(), eq("1"), eq(Duration.ofSeconds(1)))).thenReturn(true, false);
        aspect.beforePointCut(point);
        assertThatThrownBy(() -> aspect.beforePointCut(point)).isInstanceOf(ServiceException.class);
        var keys = ArgumentCaptor.forClass(String.class);
        verify(values, times(2)).setIfAbsent(keys.capture(), eq("1"), eq(Duration.ofSeconds(1)));
        assertThat(keys.getAllValues().get(0)).startsWith("application:default:idempotent:").doesNotContain("sensitive-token");
        assertThat(keys.getAllValues().get(0)).isEqualTo(keys.getAllValues().get(1));
    }

    static class Fixture {
        @Idempotent void missing(String token) { }
        @Idempotent(key="#p0") void normal(String token) { }
        @Idempotent(key="#p0", timeout=0) void invalid(String token) { }
    }
}
