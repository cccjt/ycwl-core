package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.BlockAttackInnerInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.OptimisticLockerInnerInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.PaginationInnerInterceptor;
import org.apache.ibatis.session.SqlSessionFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import javax.sql.DataSource;
import java.time.Clock;

/** 有数据库时提供统一插件链与审计字段填充，无组件扫描副作用。 */
@AutoConfiguration(after = DataSourceAutoConfiguration.class,
        beforeName = "com.baomidou.mybatisplus.autoconfigure.MybatisPlusAutoConfiguration")
@ConditionalOnClass({SqlSessionFactory.class, MybatisPlusInterceptor.class, PaginationInnerInterceptor.class})
@ConditionalOnBean(DataSource.class)
@EnableConfigurationProperties(MybatisFrameworkProperties.class)
public class MybatisPlusConfig {
    /** 先执行安全及乐观锁检查，分页插件放最后以保证计数 SQL 正确。 */
    @Bean
    @ConditionalOnMissingBean
    public MybatisPlusInterceptor mybatisPlusInterceptor(MybatisFrameworkProperties properties) {
        MybatisPlusInterceptor interceptor = new MybatisPlusInterceptor();
        interceptor.addInnerInterceptor(new BlockAttackInnerInterceptor());
        interceptor.addInnerInterceptor(new OptimisticLockerInnerInterceptor());
        PaginationInnerInterceptor pagination = new PaginationInnerInterceptor();
        // 根据连接元数据识别方言，不强制业务工程使用 MySQL。
        pagination.setMaxLimit(properties.getMaxPageSize());
        interceptor.addInnerInterceptor(pagination);
        return interceptor;
    }

    /** 默认使用全局 UTC 时钟；纯数据库应用也可独立装配。 */
    @Bean
    @ConditionalOnMissingBean(MetaObjectHandler.class)
    public UtcTimeMetaObjectHandler utcTimeMetaObjectHandler(ObjectProvider<Clock> clocks) {
        return new UtcTimeMetaObjectHandler(clocks.getIfAvailable(Clock::systemUTC));
    }

    /** SQL 诊断必须显式开启，输出只含占位符模板。 */
    @Bean
    @ConditionalOnMissingBean
    @ConditionalOnProperty(prefix = "ycwl.framework.mybatis", name = "sql-logging-enabled", havingValue = "true")
    public MyBatisSqlLogInterceptor myBatisSqlLogInterceptor() {
        return new MyBatisSqlLogInterceptor();
    }
}
