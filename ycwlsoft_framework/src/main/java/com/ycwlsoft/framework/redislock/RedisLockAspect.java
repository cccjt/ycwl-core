package com.ycwlsoft.framework.redislock;

import cn.hutool.crypto.digest.DigestUtil;
import com.ycwlsoft.framework.config.RedisFrameworkProperties;
import com.ycwlsoft.framework.exception.ServiceException;
import com.ycwlsoft.framework.utils.SpelUtil;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.aop.support.AopUtils;
import org.springframework.util.Assert;
import org.springframework.util.StringUtils;

/** 仅在 RedissonClient 可用时注册，释放前确认锁仍由当前线程持有。 */
@Aspect
public class RedisLockAspect {
    private static final Logger LOGGER = LoggerFactory.getLogger(RedisLockAspect.class);
    private final RedissonClient client;
    private final RedisFrameworkProperties properties;

    /** 注入客户端和统一命名空间。 */
    public RedisLockAspect(RedissonClient client, RedisFrameworkProperties properties) {
        this.client = client;
        this.properties = properties;
    }

    /** 未取得锁或等待中断时禁止执行业务。 */
    @Around("@annotation(redisLock)")
    public Object around(ProceedingJoinPoint point, RedisLock redisLock) throws Throwable {
        Assert.isTrue(redisLock.waitTime() >= 0, "锁等待时间不能为负数");
        Assert.isTrue(redisLock.leaseTime() == -1 || redisLock.leaseTime() > 0, "锁租期必须为 -1 或正数");
        Assert.isTrue(redisLock.leaseTime() == -1 || redisLock.timeUnit().toMillis(redisLock.leaseTime()) > 0,
                "固定锁租期必须至少为 1 毫秒");
        var method = AopUtils.getMostSpecificMethod(((MethodSignature) point.getSignature()).getMethod(), point.getTarget().getClass());
        String value = SpelUtil.parse(point.getTarget(), redisLock.key(), method, point.getArgs());
        String name = StringUtils.hasText(redisLock.lockName()) ? redisLock.lockName() : method.toGenericString();
        RLock lock = client.getLock(properties.key("lock:" + DigestUtil.sha256Hex(name + "\n" + value)));
        boolean acquired;
        try {
            acquired = redisLock.leaseTime() == -1
                    ? lock.tryLock(redisLock.waitTime(), redisLock.timeUnit())
                    : lock.tryLock(redisLock.waitTime(), redisLock.leaseTime(), redisLock.timeUnit());
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new ServiceException("获取锁时线程被中断");
        }
        if (!acquired) throw new ServiceException("操作正在处理中，请稍后重试");
        Throwable businessFailure = null;
        try {
            return point.proceed();
        } catch (Throwable failure) {
            businessFailure = failure;
            throw failure;
        } finally {
            try {
                // 固定租期可能已过期；禁止释放随后由其他请求取得的锁。
                if (lock.isHeldByCurrentThread()) lock.unlock();
            } catch (IllegalMonitorStateException ownershipLost) {
                // 检查后仍可能刚好过期；Redisson 已原子拒绝释放，不影响业务结果。
                LOGGER.warn("分布式锁已失去所有权，跳过释放");
            } catch (Throwable cleanupFailure) {
                // 清理异常不能覆盖原始业务异常；业务成功时仍向调用方暴露真实释放故障。
                if (businessFailure == null) throw cleanupFailure;
                if (businessFailure != cleanupFailure) businessFailure.addSuppressed(cleanupFailure);
            }
        }
    }
}
