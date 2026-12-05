package com.ycwlsoft.framework.redislock;

import com.ycwlsoft.framework.config.RedisFrameworkProperties;
import com.ycwlsoft.framework.exception.ServiceException;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.reflect.MethodSignature;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import java.util.concurrent.TimeUnit;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

class RedisLockAspectTest {
    final RedissonClient client = mock(RedissonClient.class);
    final RLock lock = mock(RLock.class);
    final ProceedingJoinPoint point = mock(ProceedingJoinPoint.class);
    final RedisLockAspect aspect = new RedisLockAspect(client, new RedisFrameworkProperties());

    @AfterEach void clearInterrupt() { Thread.interrupted(); }

    RedisLock prepare(String method) throws Exception {
        var signature = mock(MethodSignature.class);
        var targetMethod = Fixture.class.getDeclaredMethod(method, String.class);
        when(signature.getMethod()).thenReturn(targetMethod);
        when(point.getSignature()).thenReturn(signature);
        when(point.getTarget()).thenReturn(new Fixture());
        when(point.getArgs()).thenReturn(new Object[]{"42"});
        when(client.getLock(anyString())).thenReturn(lock);
        return targetMethod.getAnnotation(RedisLock.class);
    }

    @Test void missedLockNeverInvokesBusinessOrUnlocks() throws Throwable {
        var annotation = prepare("normal");
        when(lock.tryLock(1, TimeUnit.SECONDS)).thenReturn(false);
        assertThatThrownBy(() -> aspect.around(point, annotation)).isInstanceOf(ServiceException.class);
        verify(point, never()).proceed();
        verify(lock, never()).unlock();
    }

    @Test void expiredLeaseDoesNotUnlockAnotherOwnersLock() throws Throwable {
        var annotation = prepare("leased");
        when(lock.tryLock(1, 2, TimeUnit.SECONDS)).thenReturn(true);
        when(lock.isHeldByCurrentThread()).thenReturn(false);
        when(point.proceed()).thenReturn("done");
        assertThat(aspect.around(point, annotation)).isEqualTo("done");
        verify(lock, never()).unlock();
    }

    @Test void businessFailureReleasesOwnedLock() throws Throwable {
        var annotation = prepare("normal");
        when(lock.tryLock(1, TimeUnit.SECONDS)).thenReturn(true);
        when(lock.isHeldByCurrentThread()).thenReturn(true);
        when(point.proceed()).thenThrow(new IllegalStateException("failure"));
        assertThatThrownBy(() -> aspect.around(point, annotation)).isInstanceOf(IllegalStateException.class);
        verify(lock).unlock();
    }

    @Test void interruptionIsRestoredAndBusinessNotInvoked() throws Throwable {
        var annotation = prepare("normal");
        when(lock.tryLock(1, TimeUnit.SECONDS)).thenThrow(new InterruptedException());
        assertThatThrownBy(() -> aspect.around(point, annotation)).isInstanceOf(ServiceException.class);
        assertThat(Thread.currentThread().isInterrupted()).isTrue();
        verify(point, never()).proceed();
    }

    @Test void leaseBelowRedisPrecisionIsRejectedBeforeLocking() throws Throwable {
        var annotation = prepare("tooShort");
        assertThatThrownBy(() -> aspect.around(point, annotation)).isInstanceOf(IllegalArgumentException.class);
        verifyNoInteractions(lock);
    }

    @Test void leaseExpiresBetweenOwnershipCheckAndUnlockWithoutFailingSuccessfulBusiness() throws Throwable {
        var annotation = prepare("leased");
        when(lock.tryLock(1, 2, TimeUnit.SECONDS)).thenReturn(true);
        when(lock.isHeldByCurrentThread()).thenReturn(true);
        when(point.proceed()).thenReturn("done");
        doThrow(new IllegalMonitorStateException("lease expired")).when(lock).unlock();
        assertThat(aspect.around(point, annotation)).isEqualTo("done");
    }

    @Test void unlockFailureIsSuppressedOnOriginalBusinessFailure() throws Throwable {
        var annotation = prepare("normal");
        var businessFailure = new IllegalArgumentException("business failure");
        var cleanupFailure = new IllegalStateException("Redis disconnected");
        when(lock.tryLock(1, TimeUnit.SECONDS)).thenReturn(true);
        when(lock.isHeldByCurrentThread()).thenReturn(true);
        when(point.proceed()).thenThrow(businessFailure);
        doThrow(cleanupFailure).when(lock).unlock();
        assertThatThrownBy(() -> aspect.around(point, annotation)).isSameAs(businessFailure);
        assertThat(businessFailure.getSuppressed()).containsExactly(cleanupFailure);
    }

    @Test void ownershipCheckFailureIsSuppressedOnOriginalBusinessFailure() throws Throwable {
        var annotation = prepare("normal");
        var businessFailure = new IllegalArgumentException("business failure");
        var cleanupFailure = new IllegalStateException("Redis disconnected");
        when(lock.tryLock(1, TimeUnit.SECONDS)).thenReturn(true);
        when(lock.isHeldByCurrentThread()).thenThrow(cleanupFailure);
        when(point.proceed()).thenThrow(businessFailure);
        assertThatThrownBy(() -> aspect.around(point, annotation)).isSameAs(businessFailure);
        assertThat(businessFailure.getSuppressed()).containsExactly(cleanupFailure);
    }

    @Test void actualUnlockFailureAfterBusinessSuccessRemainsVisible() throws Throwable {
        var annotation = prepare("normal");
        var cleanupFailure = new IllegalStateException("Redis disconnected");
        when(lock.tryLock(1, TimeUnit.SECONDS)).thenReturn(true);
        when(lock.isHeldByCurrentThread()).thenReturn(true);
        when(point.proceed()).thenReturn("done");
        doThrow(cleanupFailure).when(lock).unlock();
        assertThatThrownBy(() -> aspect.around(point, annotation)).isSameAs(cleanupFailure);
    }

    static class Fixture {
        @RedisLock(key="#p0") void normal(String id) { }
        @RedisLock(key="#p0", leaseTime=2) void leased(String id) { }
        @RedisLock(key="#p0", leaseTime=1, timeUnit=TimeUnit.NANOSECONDS) void tooShort(String id) { }
    }
}
