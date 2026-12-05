package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import com.baomidou.mybatisplus.extension.plugins.inner.BlockAttackInnerInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.PaginationInnerInterceptor;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.apache.ibatis.mapping.BoundSql;
import org.apache.ibatis.mapping.ParameterMapping;
import org.apache.ibatis.session.Configuration;
import java.util.List;
import javax.sql.DataSource;
import static org.mockito.Mockito.mock;
import static org.assertj.core.api.Assertions.*;

/** 数据库能力必须按依赖启用，默认不输出 SQL 参数值。 */
class MybatisAutoConfigurationTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner()
            .withConfiguration(AutoConfigurations.of(MybatisPlusConfig.class));

    @Test
    void noDataSourceDoesNotInstallDatabasePlugins() {
        runner.run(context -> {
            assertThat(context).hasNotFailed();
            assertThat(context).doesNotHaveBean(MybatisPlusInterceptor.class);
        });
    }

    @Test
    void sqlFormatterDoesNotInterpolateSensitiveParameters() {
        Configuration configuration = new Configuration();
        BoundSql sql = new BoundSql(configuration, "select * from sample where secret = ?",
                List.of(new ParameterMapping.Builder(configuration, "secret", String.class).build()), "sensitive");
        assertThat(MyBatisSqlLogInterceptor.showSql(configuration, sql))
                .contains("secret = ?").doesNotContain("sensitive");
    }

    @Test
    void dataSourceInstallsSafetyPaginationAndClockButNotSqlLogging() {
        runner.withBean(DataSource.class, () -> mock(DataSource.class)).run(context -> {
            assertThat(context).hasNotFailed().hasSingleBean(MetaObjectHandler.class)
                    .doesNotHaveBean(MyBatisSqlLogInterceptor.class);
            var plugins = context.getBean(MybatisPlusInterceptor.class).getInterceptors();
            assertThat(plugins.getLast()).isInstanceOf(PaginationInnerInterceptor.class);
            assertThat(((PaginationInnerInterceptor) plugins.getLast()).getMaxLimit()).isEqualTo(200L);
            var guard = (BlockAttackInnerInterceptor) plugins.stream()
                    .filter(BlockAttackInnerInterceptor.class::isInstance).findFirst().orElseThrow();
            assertThatThrownBy(() -> guard.parserSingle("update sample set title = 'x'", null))
                    .isInstanceOf(RuntimeException.class);
        });
    }

    @Test
    void explicitSqlLoggingAndSmallerPageLimitAreBound() {
        runner.withBean(DataSource.class, () -> mock(DataSource.class))
                .withPropertyValues("ycwl.framework.mybatis.sql-logging-enabled=true",
                        "ycwl.framework.mybatis.max-page-size=50")
                .run(context -> {
                    assertThat(context).hasSingleBean(MyBatisSqlLogInterceptor.class);
                    var pagination = (PaginationInnerInterceptor) context.getBean(MybatisPlusInterceptor.class)
                            .getInterceptors().getLast();
                    assertThat(pagination.getMaxLimit()).isEqualTo(50L);
                });
    }
}
