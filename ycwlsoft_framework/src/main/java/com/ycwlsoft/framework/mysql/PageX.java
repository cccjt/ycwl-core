package com.ycwlsoft.framework.mysql;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;

import static java.util.stream.Collectors.toList;

/**
 * @author CCC
 */
@EqualsAndHashCode(callSuper = true)
@Data
public class PageX<T> extends Page<T> {
    @Serial
    private static final long serialVersionUID = 1L;

    public PageX(long currentPage, long pageSize) {
        this.setCurrent(currentPage);
        this.setSize(pageSize);
    }

    public PageX(IPage<T> page) {
        this.setCurrent(page.getCurrent());
        this.setSize(page.getSize());
        this.setTotal(page.getTotal());
        this.setPages(page.getPages());
    }

    public static <T> PageX<T> of(IPage<T> page) {
        PageX<T> pageX = new PageX<>(page);
        pageX.setRecords(page.getRecords());
        return pageX;
    }

    private Map<String, Object> otherData = new HashMap<>();

    public PageX<T> put(String key, Object value) {
        otherData.put(key, value);
        return this;
    }

    // 删除
    public PageX<T> remove(String key) {
        otherData.remove(key);
        return this;
    }

    public PageX<T> map(Function<? super T, ? extends T> fn) {
        List<T> collect = this.getRecords().stream().map(fn).collect(toList());
        this.setRecords(collect);
        return this;
    }

//    @Override
//    public <T> PageX<T> convert(Function<? super T, ? extends R> mapper) {
//        List<R> collect = this.getRecords().stream().map(mapper).collect(toList());
//        setRecords(collect);
//    }
}
