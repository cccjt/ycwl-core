package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.core.metadata.IPage;
import java.util.List;
import java.util.Objects;
import java.util.function.Function;

/** 对外分页协议，避免暴露 MyBatis-Plus 的插件内部属性。 */
public record PageResult<T>(List<T> list, long total, long page, long pageSize) {
    /** 固定结果快照，防止后续修改分页实体影响响应。 */
    public PageResult {
        list = List.copyOf(Objects.requireNonNull(list, "分页列表不能为空"));
    }

    /** 保持原类型转换分页响应。 */
    public static <T> PageResult<T> from(IPage<T> source) {
        return from(source, Function.identity());
    }

    /** 转换实体为业务 DTO，同时保留总数与请求页码。 */
    public static <T, R> PageResult<R> from(IPage<T> source, Function<? super T, ? extends R> mapper) {
        Objects.requireNonNull(source, "分页对象不能为空");
        Objects.requireNonNull(mapper, "转换方法不能为空");
        List<R> list = source.getRecords().stream().<R>map(mapper).toList();
        return new PageResult<>(list, source.getTotal(), source.getCurrent(), source.getSize());
    }
}
