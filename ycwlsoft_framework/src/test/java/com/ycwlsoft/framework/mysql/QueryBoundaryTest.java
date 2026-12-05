package com.ycwlsoft.framework.mysql;

import org.junit.jupiter.api.Test;
import java.util.List;
import static org.assertj.core.api.Assertions.*;

/** 查询边界必须保留调用方明确给出的限制。 */
class QueryBoundaryTest {
    @Test
    void singleRangeValueMeansLowerBound() {
        QueryWrapperX<Object> query = new QueryWrapperX<>().betweenIfPresent("amount", new Object[]{10});
        assertThat(query.getSqlSegment()).contains("amount >=");
        assertThat(query.getParamNameValuePairs()).containsValue(10);
    }

    @Test
    void emptyInMatchesNothingWhileNullOptionalFilterIsAbsent() {
        assertThat(new QueryWrapperX<>().inIfPresent("code", List.of()).getSqlSegment()).contains("1 = 0");
        assertThat(new QueryWrapperX<>().in("code", List.of()).getSqlSegment()).contains("1 = 0");
        assertThat(new QueryWrapperX<>().inIfPresent("code", (List<?>) null).getSqlSegment()).isEmpty();
        assertThat(new LambdaQueryWrapperX<>().inIfPresent(null, List.of()).getSqlSegment()).contains("1 = 0");
        assertThat(new QueryWrapperX<>().inIfPresent("code", new Object[0]).getSqlSegment()).contains("1 = 0");
        assertThat(new LambdaQueryWrapperX<>().in(true, null, new Object[0]).getSqlSegment()).contains("1 = 0");
        assertThat(new QueryWrapperX<>().in(false, "code", List.of()).getSqlSegment()).isEmpty();
    }

    @Test
    void malformedRangeIsRejectedInsteadOfSilentlyDiscardingValues() {
        assertThatThrownBy(() -> new QueryWrapperX<>().betweenIfPresent("amount", new Object[]{1, 2, 3}))
                .isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new LambdaQueryWrapperX<>().betweenIfPresent(null, new Object[]{1, 2, 3}))
                .isInstanceOf(IllegalArgumentException.class);
        assertThat(new QueryWrapperX<>().betweenIfPresent("amount", new Object[0]).getSqlSegment()).isEmpty();
        assertThat(new QueryWrapperX<>().betweenIfPresent("amount", new Object[]{null, 20}).getSqlSegment())
                .contains("amount <=");
    }

    @Test
    void invalidPaginationCannotReachSql() {
        BasePageParam page = new BasePageParam();
        assertThat(page.buildPage().getSize()).isEqualTo(10);
        assertThatThrownBy(() -> page.setPage(0)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> page.setSize(null)).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> page.setSize(201)).isInstanceOf(IllegalArgumentException.class);
        page.setPage(Integer.MAX_VALUE);
        page.setSize(200);
        assertThat(page.getPageForm()).isEqualTo(429496729200L);
    }
}
