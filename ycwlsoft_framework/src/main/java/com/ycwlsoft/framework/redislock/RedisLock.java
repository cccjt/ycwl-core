package com.ycwlsoft.framework.redislock;

import java.lang.annotation.*;
import java.util.concurrent.TimeUnit;

/** 有界等待的分布式互斥锁；默认由 Redisson watchdog 自动续期。 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RedisLock {
    /** 锁用途名称，留空时使用完整方法签名隔离。 */
    String lockName() default "";
    /** 显式 SpEL 业务键，例如 #p0；不得为空。 */
    String key();
    /** 最长等待时间，默认 1 秒；0 表示立即尝试。 */
    long waitTime() default 1;
    /** -1 使用 watchdog；正数使用固定租期，业务必须在租期内完成。 */
    long leaseTime() default -1;
    /** 等待与固定租期共用的时间单位。 */
    TimeUnit timeUnit() default TimeUnit.SECONDS;
}
