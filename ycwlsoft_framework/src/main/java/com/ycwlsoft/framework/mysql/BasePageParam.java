package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

/** 标准分页入参；构造 SQL 前即拒绝非法页码和过大页面。 */
@Getter
public class BasePageParam {
    public static final int MAX_PAGE_SIZE = 200;
    @NotNull @Min(1)
    private Integer page = 1;
    @NotNull @Min(1) @Max(MAX_PAGE_SIZE)
    private Integer size = 10;
    @Setter
    private String searchWord;

    /** 页码从 1 开始，非法输入不得静默改变查询范围。 */
    public void setPage(Integer page) {
        if (page == null || page < 1) {
            throw new IllegalArgumentException("页码必须大于等于 1");
        }
        this.page = page;
    }

    /** 每页最多 200 条，避免绕过参数校验触发无限分页。 */
    public void setSize(Integer size) {
        if (size == null || size < 1 || size > MAX_PAGE_SIZE) {
            throw new IllegalArgumentException("每页条数必须在 1 到 200 之间");
        }
        this.size = size;
    }

    /** 以 long 计算偏移，避免大页码的整数溢出。 */
    public long getPageForm() {
        return (page.longValue() - 1) * size;
    }

    /** 构建 MyBatis-Plus 分页查询对象。 */
    public <T> Page<T> buildPage() {
        return MyBatisUtils.buildPage(this);
    }

    /** 构建带附加数据能力的内部分页对象。 */
    public <T> PageX<T> getPageX() {
        return new PageX<>(page, size);
    }
}
