package com.ycwlsoft.framework.utils;

import org.springframework.context.expression.MethodBasedEvaluationContext;
import org.springframework.core.DefaultParameterNameDiscoverer;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.util.Assert;
import java.lang.reflect.Method;

/** 注解中受信任的 SpEL key 解析，支持参数名及 #p0/#a0。 */
public final class SpelUtil {
    private static final SpelExpressionParser PARSER = new SpelExpressionParser();
    private static final DefaultParameterNameDiscoverer PARAMETERS = new DefaultParameterNameDiscoverer();
    private SpelUtil() { }

    /** 空表达式或空结果直接失败，避免不同请求误用同一全局键。 */
    public static String parse(Object rootObject, String spel, Method method, Object[] args) {
        Assert.hasText(spel, "SpEL key 不能为空");
        var context = new MethodBasedEvaluationContext(rootObject, method, args, PARAMETERS);
        String result = PARSER.parseExpression(spel).getValue(context, String.class);
        Assert.hasText(result, "SpEL key 结果不能为空");
        return result;
    }
}
