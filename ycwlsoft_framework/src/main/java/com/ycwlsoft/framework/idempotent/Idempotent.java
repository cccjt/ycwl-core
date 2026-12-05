package com.ycwlsoft.framework.idempotent;

import java.lang.annotation.*;
import java.util.concurrent.TimeUnit;

/** 重复提交时间窗口防护；不提供数据库事务级或持久业务幂等保证。 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface Idempotent {
    /** 防重复窗口；即使业务失败也保留到超时，必须为正数。 */
    int timeout() default 1;
    /** 窗口时间单位。 */
    TimeUnit timeUnit() default TimeUnit.SECONDS;
    /** 重复请求的业务提示。 */
    String message() default "重复请求，请稍后重试";
    /** 防重用途前缀。 */
    String prefixKey() default "idempotent";
    /** 必须显式填写稳定业务标识的 SpEL，例如 #p0 + ':' + #p1；空值立即失败。 */
    String key() default "";
}
