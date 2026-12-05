package com.ycwlsoft.framework.mysql;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** MyBatis 公共参数，仅暴露容量与诊断开关。 */
@Getter
@ConfigurationProperties("ycwl.framework.mybatis")
public class MybatisFrameworkProperties {
    private long maxPageSize = BasePageParam.MAX_PAGE_SIZE;
    @Setter
    private boolean sqlLoggingEnabled = false;

    /** 可收紧查询上限，但不能扩大公共分页协议允许的最大值。 */
    public void setMaxPageSize(long maxPageSize) {
        if (maxPageSize < 1 || maxPageSize > BasePageParam.MAX_PAGE_SIZE) {
            throw new IllegalArgumentException("分页上限必须在 1 到 200 之间");
        }
        this.maxPageSize = maxPageSize;
    }
}
