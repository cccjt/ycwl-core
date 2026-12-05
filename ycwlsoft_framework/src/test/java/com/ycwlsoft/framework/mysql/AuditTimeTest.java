package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.core.MybatisConfiguration;
import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;
import org.apache.ibatis.builder.MapperBuilderAssistant;
import org.apache.ibatis.reflection.SystemMetaObject;
import org.junit.jupiter.api.Test;
import java.time.*;
import static org.assertj.core.api.Assertions.*;

/** 时间填充始终使用同一时钟的 UTC 时间，不依赖服务器默认时区。 */
class AuditTimeTest {
    static class Audited {
        @TableId public Long id;
        @TableField(fill = FieldFill.INSERT) public LocalDateTime createTime;
        @TableField(fill = FieldFill.INSERT_UPDATE) public LocalDateTime updateTime;
    }

    @Test
    void insertPreservesCreationTimeAndUpdateRefreshesTimestamp() {
        TableInfoHelper.initTableInfo(new MapperBuilderAssistant(new MybatisConfiguration(), "audit"), Audited.class);
        Clock clock = Clock.fixed(Instant.parse("2026-11-16T08:00:00Z"), ZoneId.of("Asia/Shanghai"));
        var handler = new UtcTimeMetaObjectHandler(clock);
        Audited entity = new Audited();
        entity.createTime = LocalDateTime.of(2020, 1, 1, 0, 0);
        handler.insertFill(SystemMetaObject.forObject(entity));
        assertThat(entity.createTime).isEqualTo(LocalDateTime.of(2020, 1, 1, 0, 0));
        assertThat(entity.updateTime).isEqualTo(LocalDateTime.of(2026, 11, 16, 8, 0));
        entity.updateTime = LocalDateTime.of(2020, 1, 1, 0, 0);
        handler.updateFill(SystemMetaObject.forObject(entity));
        assertThat(entity.updateTime).isEqualTo(LocalDateTime.of(2026, 11, 16, 8, 0));
    }

    @Test
    void entitiesWithoutAuditFieldsAreUnaffected() {
        var handler = new UtcTimeMetaObjectHandler(Clock.systemUTC());
        assertThatCode(() -> handler.insertFill(SystemMetaObject.forObject(new Object()))).doesNotThrowAnyException();
        assertThatCode(() -> handler.updateFill(SystemMetaObject.forObject(new Object()))).doesNotThrowAnyException();
    }
}
