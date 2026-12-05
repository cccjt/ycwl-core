package com.ycwlsoft.framework.exception;

import com.ycwlsoft.framework.config.Result;
import java.io.Serial;
import java.util.Objects;

/** 不可变的业务异常，明确区分业务错误码和 HTTP 状态。 */
public final class ServiceException extends RuntimeException {
    @Serial
    private static final long serialVersionUID = 1L;
    private final int code;
    private final int httpStatus;

    /** 普通业务错误默认使用 HTTP 400。 */
    public ServiceException(String message) {
        this(Result.FAIL, 400, message);
    }

    /** 指定业务错误码，HTTP 状态默认 400。 */
    public ServiceException(int code, String message) {
        this(code, 400, message);
    }

    /** 业务码和 HTTP 状态分别声明，禁止异常返回成功状态。 */
    public ServiceException(int code, int httpStatus, String message) {
        super(Objects.requireNonNull(message, "异常提示不能为空"));
        if (httpStatus < 400 || httpStatus > 599 || code == Result.SUCCESS) {
            throw new IllegalArgumentException("业务异常必须使用错误状态和非成功业务码");
        }
        this.httpStatus = httpStatus;
        this.code = code;
    }

    /** 获取业务错误码。 */
    public int getCode() {
        return code;
    }

    /** 获取实际 HTTP 错误状态。 */
    public int getHttpStatus() {
        return httpStatus;
    }
}
