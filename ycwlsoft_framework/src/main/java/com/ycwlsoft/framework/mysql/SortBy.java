package com.ycwlsoft.framework.mysql;

import lombok.Data;
import lombok.ToString;

/**
 * @author: CCC
 * @date: 2024/4/25 上午7:19
 * @description:
 */
@Data
@ToString
public class SortBy {
    public String field;
    public String order;
}
