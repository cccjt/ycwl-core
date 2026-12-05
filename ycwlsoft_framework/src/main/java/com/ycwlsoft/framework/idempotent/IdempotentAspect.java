package com.ycwlsoft.framework.idempotent;

import cn.hutool.crypto.digest.DigestUtil;
import com.ycwlsoft.framework.config.RedisFrameworkProperties;
import com.ycwlsoft.framework.exception.ServiceException;
import com.ycwlsoft.framework.utils.SpelUtil;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.aop.support.AopUtils;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.util.Assert;
import java.time.Duration;

/** 原子 SET NX + TTL 防重；业务执行成功或失败都不提前释放时间窗口。 */
@Aspect
public class IdempotentAspect {
    private final StringRedisTemplate template;
    private final RedisFrameworkProperties properties;

    /** 注入模板，不依赖静态 Spring 上下文。 */
    public IdempotentAspect(StringRedisTemplate template, RedisFrameworkProperties properties) {
        this.template = template;
        this.properties = properties;
    }

    /** 使用真实方法解析参数名，并对业务标识做摘要，避免令牌明文进入 Redis 键。 */
    @Before("@annotation(com.ycwlsoft.framework.idempotent.Idempotent)")
    public void beforePointCut(JoinPoint point) {
        var declared = ((MethodSignature) point.getSignature()).getMethod();
        var method = AopUtils.getMostSpecificMethod(declared, point.getTarget().getClass());
        Idempotent annotation = AnnotatedElementUtils.findMergedAnnotation(method, Idempotent.class);
        if (annotation == null) annotation = AnnotatedElementUtils.findMergedAnnotation(declared, Idempotent.class);
        Assert.notNull(annotation, "缺少 Idempotent 注解");
        Assert.hasText(annotation.prefixKey(), "防重前缀不能为空");
        Assert.isTrue(annotation.timeout() > 0, "防重窗口必须为正数");
        Duration ttl = Duration.ofNanos(annotation.timeUnit().toNanos(annotation.timeout()));
        RedisFrameworkProperties.requireTtl(ttl);
        String value = SpelUtil.parse(point.getTarget(), annotation.key(), method, point.getArgs());
        String key = properties.key(annotation.prefixKey() + ":" + DigestUtil.sha256Hex(method.toGenericString() + "\n" + value));
        Boolean accepted = template.opsForValue().setIfAbsent(key, "1", ttl);
        if (!Boolean.TRUE.equals(accepted)) throw new ServiceException(annotation.message());
    }
}
