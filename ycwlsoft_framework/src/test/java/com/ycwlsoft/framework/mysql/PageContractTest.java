package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import org.junit.jupiter.api.Test;
import java.util.List;
import java.util.Map;
import static org.assertj.core.api.Assertions.*;

/** 分页协议与排序入口必须独立于客户端提交的 SQL 字符串。 */
class PageContractTest {
    @Test
    void sortingUsesApprovedDatabaseColumn() {
        var page = MyBatisUtils.buildPage(new BasePageParam(),
                List.of(new SortingField("created", "desc")), Map.of("created", "create_time"));
        assertThat(page.orders()).singleElement().satisfies(order -> {
            assertThat(order.getColumn()).isEqualTo("create_time");
            assertThat(order.isAsc()).isFalse();
        });
    }

    @Test
    void unknownFieldDirectionOrSqlExpressionIsRejected() {
        assertThatThrownBy(() -> MyBatisUtils.buildPage(new BasePageParam(),
                List.of(new SortingField("id desc; drop table x", "asc")), Map.of("id", "id")))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> MyBatisUtils.buildPage(new BasePageParam(),
                List.of(new SortingField("id", "sideways")), Map.of("id", "id")))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> MyBatisUtils.buildPage(new BasePageParam(),
                List.of(new SortingField("id", "asc")), Map.of("id", "id; delete from x")))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void mappedResultRetainsRequestedPageAndTotal() {
        Page<Integer> source = new Page<>(3, 10, 24);
        source.setRecords(List.of(21, 22, 23, 24));
        PageResult<String> result = PageResult.from(source, Object::toString);
        assertThat(result.list()).containsExactly("21", "22", "23", "24");
        assertThat(result.total()).isEqualTo(24);
        assertThat(result.page()).isEqualTo(3);
        assertThat(result.pageSize()).isEqualTo(10);
    }
}
