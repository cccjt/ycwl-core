package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.core.handlers.MetaObjectHandler;
import org.apache.ibatis.reflection.MetaObject;
import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Objects;

/** 按 @TableField(fill=...) 为可选的审计字段填充 UTC 时间。 */
public final class UtcTimeMetaObjectHandler implements MetaObjectHandler {
    private final Clock clock;

    /** 使用应用统一时钟，便于固定时间测试。 */
    public UtcTimeMetaObjectHandler(Clock clock) {
        this.clock = Objects.requireNonNull(clock, "时钟不能为空");
    }

    /** 创建时保留显式传入的审计时间。 */
    @Override
    public void insertFill(MetaObject metaObject) {
        LocalDateTime now = LocalDateTime.ofInstant(clock.instant(), ZoneOffset.UTC);
        if (metaObject.hasSetter("createTime")) {
            strictInsertFill(metaObject, "createTime", LocalDateTime.class, now);
        }
        if (metaObject.hasSetter("updateTime")) {
            strictInsertFill(metaObject, "updateTime", LocalDateTime.class, now);
        }
    }

    /** 更新时刷新已声明自动填充的更新时间，不改写创建时间。 */
    @Override
    public void updateFill(MetaObject metaObject) {
        if (!metaObject.hasSetter("updateTime")) {
            return;
        }
        var table = findTableInfo(metaObject);
        if (table != null && table.getFieldList().stream().anyMatch(field ->
                "updateTime".equals(field.getProperty()) && field.isWithUpdateFill()
                        && field.getPropertyType() == LocalDateTime.class)) {
            setFieldValByName("updateTime", LocalDateTime.ofInstant(clock.instant(), ZoneOffset.UTC), metaObject);
        }
    }
}
