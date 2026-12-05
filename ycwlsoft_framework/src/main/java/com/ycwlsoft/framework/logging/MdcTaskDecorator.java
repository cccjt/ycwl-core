package com.ycwlsoft.framework.logging;

import java.util.Map;
import org.slf4j.MDC;
import org.springframework.core.task.TaskDecorator;

/** 将提交时的日志上下文复制到任务中，并恢复工作线程原有上下文。 */
public final class MdcTaskDecorator implements TaskDecorator {
    @Override
    public Runnable decorate(Runnable runnable) {
        Map<String, String> captured = MDC.getCopyOfContextMap();
        return () -> {
            Map<String, String> previous = MDC.getCopyOfContextMap();
            restore(captured);
            try { runnable.run(); }
            finally { restore(previous); }
        };
    }

    /** 空上下文也必须清理，防止线程池串号。 */
    static void restore(Map<String, String> context) {
        if (context == null) MDC.clear();
        else MDC.setContextMap(context);
    }
}
