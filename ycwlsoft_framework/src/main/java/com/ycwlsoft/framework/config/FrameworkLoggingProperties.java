package com.ycwlsoft.framework.config;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** 请求日志统一参数。 */
@ConfigurationProperties("ycwl.framework.logging")
public class FrameworkLoggingProperties {
    /** 请求日志默认开启。 */
    private boolean enabled = true;
    /** 超过此耗时输出 WARN，正常请求输出 INFO。 */
    private Duration slowRequestThreshold = Duration.ofSeconds(1);

    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public Duration getSlowRequestThreshold() { return slowRequestThreshold; }
    /** 非正数阈值通常是配置错误，启动时拒绝。 */
    public void setSlowRequestThreshold(Duration threshold) {
        if (threshold == null || threshold.isNegative() || threshold.isZero()) {
            throw new IllegalArgumentException("慢请求阈值必须为正数");
        }
        this.slowRequestThreshold = threshold;
    }
}
