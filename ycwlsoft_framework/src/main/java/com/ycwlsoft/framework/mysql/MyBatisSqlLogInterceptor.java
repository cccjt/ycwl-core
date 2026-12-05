package com.ycwlsoft.framework.mysql;

import org.apache.ibatis.executor.statement.StatementHandler;
import org.apache.ibatis.mapping.BoundSql;
import org.apache.ibatis.plugin.Interceptor;
import org.apache.ibatis.plugin.Intercepts;
import org.apache.ibatis.plugin.Invocation;
import org.apache.ibatis.plugin.Signature;
import org.apache.ibatis.session.Configuration;
import org.apache.ibatis.session.ResultHandler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.sql.Statement;
import java.util.concurrent.TimeUnit;

/** 显式启用的 SQL 模板诊断；不展开参数，避免泄露业务数据。 */
@Intercepts({
        @Signature(type = StatementHandler.class, method = "query", args = {Statement.class, ResultHandler.class}),
        @Signature(type = StatementHandler.class, method = "update", args = {Statement.class}),
        @Signature(type = StatementHandler.class, method = "batch", args = {Statement.class})
})
public class MyBatisSqlLogInterceptor implements Interceptor {
    private static final Logger LOG = LoggerFactory.getLogger(MyBatisSqlLogInterceptor.class);

    /** 未开启 DEBUG 时不提取和格式化 SQL，异常仍按原调用链抛出。 */
    @Override
    public Object intercept(Invocation invocation) throws Throwable {
        if (!LOG.isDebugEnabled()) {
            return invocation.proceed();
        }
        long started = System.nanoTime();
        try {
            return invocation.proceed();
        } finally {
            StatementHandler handler = (StatementHandler) invocation.getTarget();
            LOG.debug("SQL elapsedMs={} template={}", TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started),
                    showSql(null, handler.getBoundSql()));
        }
    }

    /** 返回占位符 SQL，保持字符串内容原样，绝不读取参数值。 */
    public static String showSql(Configuration configuration, BoundSql boundSql) {
        return boundSql.getSql();
    }
}
