package com.ycwlsoft.framework.mysql;

import cn.hutool.db.sql.Direction;
import com.baomidou.mybatisplus.core.conditions.Wrapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.TableInfo;
import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;
import com.baomidou.mybatisplus.core.toolkit.LambdaUtils;
import com.baomidou.mybatisplus.core.toolkit.support.SFunction;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.toolkit.Db;
import org.apache.ibatis.annotations.Param;

import java.util.Collection;
import java.util.List;


/**
 * 在 MyBatis Plus 的 BaseMapper 的基础上拓展，提供更多的能力
 *
 * @author CCC
 */
public interface BaseMapperX<T> extends BaseMapper<T> {

    default Page<T> selectPage(BasePageParam pageParam) {
        return selectPage(MyBatisUtils.buildPage(pageParam), null);
    }

    default Page<T> selectPage(BasePageParam pageParam, @Param("ew") Wrapper<T> queryWrapper) {
        return selectPage(MyBatisUtils.buildPage(pageParam), queryWrapper);
    }

    default T selectOne(SFunction<T, ?> field, Object value) {
        return selectOne(new LambdaQueryWrapper<T>().eq(field, value));
    }

    default T selectOne(String field1, Object value1, String field2, Object value2) {
        return selectOne(new QueryWrapper<T>().eq(field1, value1).eq(field2, value2));
    }

    default T selectOne(SFunction<T, ?> field1, Object value1, SFunction<T, ?> field2, Object value2) {
        return selectOne(new LambdaQueryWrapper<T>().eq(field1, value1).eq(field2, value2));
    }

    default Long selectCount() {
        return selectCount(new QueryWrapper<T>());
    }

    default Long selectCount(String field, Object value) {
        return selectCount(new QueryWrapper<T>().eq(field, value));
    }

    default Long selectCount(SFunction<T, ?> field1, Object value1, SFunction<T, ?> field2, Object value2) {
        return selectCount(new LambdaQueryWrapper<T>().eq(field1, value1).eq(field2, value2));
    }

    default Long selectCount(SFunction<T, ?> field, Object value) {
        return selectCount(new LambdaQueryWrapper<T>().eq(field, value));
    }

    default List<T> selectList() {
        return selectList(new QueryWrapper<>());
    }

    default List<T> selectList(String field, Object value) {
        return selectList(new QueryWrapper<T>().eq(field, value));
    }

    default List<T> selectList(SFunction<T, ?> field, Object value) {
        return selectList(new LambdaQueryWrapperX<T>().eq(field, value));
    }

    default List<T> selectList(SFunction<T, ?> field, Object value, SFunction<T, ?> column) {
        return selectList(new LambdaQueryWrapperX<T>().eq(field, value).orderByDesc(column));
    }

    default List<T> selectList(SFunction<T, ?> field, Object value, Direction direction, SFunction<T, ?> column) {
        return selectList(new LambdaQueryWrapper<T>().eq(field, value)
                .orderBy(true, direction.equals(Direction.ASC), column));
    }

    /** 按值集合查询，空集合直接返回空结果。 */
    default List<T> selectList(String field, Collection<?> values) {
        // 明确的空集直接返回，避免无效 SQL 或扩大查询。
        if (values == null || values.isEmpty()) {
            return List.of();
        }
        return selectList(new QueryWrapper<T>().in(field, values));
    }

    /** 按 Lambda 字段和值集合查询，空集合不访问数据库。 */
    default List<T> selectList(SFunction<T, ?> field, Collection<?> values) {
        if (values == null || values.isEmpty()) {
            return List.of();
        }
        return selectList(new LambdaQueryWrapper<T>().in(field, values));
    }

    default int deletetList(SFunction<T, ?> field, Object value) {
        return delete(new LambdaQueryWrapper<T>().eq(field, value));
    }

    /**
     * 批量插入，适合大量数据插入
     *
     * @param entities 实体们
     */
    default void insertBatch(Collection<T> entities) {
        Db.saveBatch(entities);
    }

    /**
     * 批量插入，适合大量数据插入
     *
     * @param entities 实体们
     * @param size     插入数量 Db.saveBatch 默认为 1000
     */
    default void insertBatch(Collection<T> entities, int size) {
        Db.saveBatch(entities, size);
    }

    /** 按实体主键批量更新，不提供无条件整表更新入口。 */
    default void updateBatch(Collection<T> entities, int size) {
        Db.updateBatchById(entities, size);
    }

    /** 读取实体主键映射，避免假定数据库主键列名固定为 id。 */
    default void updateFieldById(Object id, SFunction<T, ?> field, Object value) {
        if (id == null || field == null) {
            throw new IllegalArgumentException("主键与更新字段不能为空");
        }
        Class<?> entityType = LambdaUtils.extract(field).getInstantiatedClass();
        TableInfo tableInfo = TableInfoHelper.getTableInfo(entityType);
        if (tableInfo == null || !tableInfo.havePK()) {
            throw new IllegalArgumentException("实体必须配置主键映射");
        }
        LambdaUpdateWrapper<T> updateWrapper = new LambdaUpdateWrapper<>();
        // 列名来自服务端实体元数据，主键值始终使用绑定参数。
        updateWrapper.apply(tableInfo.getKeyColumn() + " = {0}", id);
        updateWrapper.set(field, value);
        update(null, updateWrapper);
    }
}
