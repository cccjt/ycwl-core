package com.ycwlsoft.framework.config;

import com.ycwlsoft.framework.exception.ServiceException;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.FilteredClassLoader;
import org.springframework.core.OverridingClassLoader;
import static org.assertj.core.api.Assertions.*;

/** Redis/AOP 等非 Web 应用也能抛出通用业务异常。 */
class ServiceExceptionTest {
    @Test
    void invalidErrorStatusOrSuccessCodeIsRejected() {
        assertThatThrownBy(() -> new ServiceException(1, 200, "错误")).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new ServiceException(1, 600, "错误")).isInstanceOf(IllegalArgumentException.class);
        assertThatThrownBy(() -> new ServiceException(0, 400, "错误")).isInstanceOf(IllegalArgumentException.class);
        assertThat(new ServiceException(1002, 409, "冲突").getCode()).isEqualTo(1002);
    }

    @Test
    void businessExceptionCanBeCreatedWithoutSpringWeb() throws Exception {
        var isolated = new OverridingClassLoader(new FilteredClassLoader("org.springframework.http", "org.springframework.web")) {
            @Override
            protected boolean isEligibleForOverriding(String name) {
                return name.equals(ServiceException.class.getName());
            }
        };
        Class<?> type = isolated.loadClass(ServiceException.class.getName());
        assertThat(type.getClassLoader()).isSameAs(isolated);
        assertThatCode(() -> {
            Object exception = type.getConstructor(String.class).newInstance("操作正在处理中");
            assertThat(type.getMethod("getMessage").invoke(exception)).isEqualTo("操作正在处理中");
            assertThat(type.getMethod("getHttpStatus").invoke(exception)).isEqualTo(400);
        }).doesNotThrowAnyException();
    }
}
