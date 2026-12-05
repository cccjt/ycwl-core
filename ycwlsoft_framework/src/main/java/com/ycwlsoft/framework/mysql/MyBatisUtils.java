package com.ycwlsoft.framework.mysql;

import cn.hutool.core.collection.CollectionUtil;
import com.baomidou.mybatisplus.core.metadata.OrderItem;
import com.baomidou.mybatisplus.core.toolkit.StringPool;
import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.InnerInterceptor;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import net.sf.jsqlparser.expression.Alias;
import net.sf.jsqlparser.schema.Column;
import net.sf.jsqlparser.schema.Table;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * MyBatis 工具类
 *
 * @author CCC
 */
public class MyBatisUtils {

    private static final String MYSQL_ESCAPE_CHARACTER = "`";

    /** 创建标准分页，不包含外部排序参数。 */
    public static <T> Page<T> buildPage(BasePageParam pageParam) {
        return buildPage(pageParam, List.of(), Map.of());
    }

    /** 将请求字段映射为服务端白名单中的列名，拒绝未知字段和 SQL 表达式。 */
    public static <T> Page<T> buildPage(BasePageParam pageParam, Collection<SortingField> sortingFields,
                                      Map<String, String> allowedColumns) {
        Objects.requireNonNull(pageParam, "分页参数不能为空");
        Objects.requireNonNull(allowedColumns, "排序白名单不能为空");
        // 同时防止子类重写 getter 或反射绑定绕过 setter 校验。
        if (pageParam.getPage() == null || pageParam.getPage() < 1
                || pageParam.getSize() == null || pageParam.getSize() < 1
                || pageParam.getSize() > BasePageParam.MAX_PAGE_SIZE) {
            throw new IllegalArgumentException("分页参数超出允许范围");
        }
        // 页码 + 数量
        Page<T> page = new Page<>(pageParam.getPage(), pageParam.getSize());
        // 排序字段
        if (!CollectionUtil.isEmpty(sortingFields)) {
            for (SortingField sorting : sortingFields) {
                if (sorting == null || sorting.getField() == null) {
                    throw new IllegalArgumentException("排序字段不能为空");
                }
                String column = allowedColumns.get(sorting.getField());
                if (column == null || !column.matches("[A-Za-z_][A-Za-z0-9_]*(\\.[A-Za-z_][A-Za-z0-9_]*)?")) {
                    throw new IllegalArgumentException("排序字段未获允许");
                }
                if (!SortingField.ORDER_ASC.equalsIgnoreCase(sorting.getOrder())
                        && !SortingField.ORDER_DESC.equalsIgnoreCase(sorting.getOrder())) {
                    throw new IllegalArgumentException("排序方向只能为 asc 或 desc");
                }
                page.addOrder(SortingField.ORDER_ASC.equalsIgnoreCase(sorting.getOrder())
                        ? OrderItem.asc(column) : OrderItem.desc(column));
            }
        }
        return page;
    }

    /**
     * 将拦截器添加到链中
     * 由于 MybatisPlusInterceptor 不支持添加拦截器，所以只能全量设置
     *
     * @param interceptor 链
     * @param inner       拦截器
     * @param index       位置
     */
    public static void addInterceptor(MybatisPlusInterceptor interceptor, InnerInterceptor inner, int index) {
        List<InnerInterceptor> inners = new ArrayList<>(interceptor.getInterceptors());
        inners.add(index, inner);
        interceptor.setInterceptors(inners);
    }

    /**
     * 获得 Table 对应的表名
     * <p>
     * 兼容 MySQL 转义表名 `t_xxx`
     *
     * @param table 表
     * @return 去除转移字符后的表名
     */
    public static String getTableName(Table table) {
        String tableName = table.getName();
        if (tableName.startsWith(MYSQL_ESCAPE_CHARACTER) && tableName.endsWith(MYSQL_ESCAPE_CHARACTER)) {
            tableName = tableName.substring(1, tableName.length() - 1);
        }
        return tableName;
    }

    /**
     * 构建 Column 对象
     *
     * @param tableName  表名
     * @param tableAlias 别名
     * @param column     字段名
     * @return Column 对象
     */
    public static Column buildColumn(String tableName, Alias tableAlias, String column) {
        if (tableAlias != null) {
            tableName = tableAlias.getName();
        }
        return new Column(tableName + StringPool.DOT + column);
    }

}
