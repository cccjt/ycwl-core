package com.ycwlsoft.framework.config;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;
import java.io.Serial;
import java.io.Serializable;

/** 统一接口响应；业务码独立于 HTTP 状态，三个字段始终保留。 */
@Data
@JsonInclude(JsonInclude.Include.ALWAYS)
public class Result<T> implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;
    public static final int SUCCESS = 0;
    public static final int FAIL = 1;
    private int code;
    private String msg;
    private T data;

    /** 返回无数据的成功结果。 */
    public static <T> Result<T> success() {
        return create(SUCCESS, "", null);
    }

    /** 返回包含数据的成功结果。 */
    public static <T> Result<T> success(T data) {
        return create(SUCCESS, "", data);
    }

    /** 返回包含提示信息的成功结果。 */
    public static <T> Result<T> success(T data, String msg) {
        return create(SUCCESS, msg, data);
    }

    /** 返回默认业务失败结果。 */
    public static <T> Result<T> error() {
        return error("操作失败");
    }

    /** 返回指定提示的业务失败结果。 */
    public static <T> Result<T> error(String msg) {
        return create(FAIL, msg, null);
    }

    /** 返回指定业务错误码，不隐式改变 HTTP 状态。 */
    public static <T> Result<T> error(int code, String msg) {
        return create(code, msg, null);
    }

    /** 返回包含业务辅助数据的失败结果。 */
    public static <T> Result<T> error(T data, String msg) {
        return create(FAIL, msg, data);
    }

    /** 空响应不视为成功。 */
    public static boolean isSuccess(Result<?> result) {
        return result != null && result.getCode() == SUCCESS;
    }

    /** 判断结果是否未成功。 */
    public static boolean isError(Result<?> result) {
        return !isSuccess(result);
    }

    /** 集中构造公开协议，避免各入口遗漏字段。 */
    private static <T> Result<T> create(int code, String msg, T data) {
        Result<T> result = new Result<>();
        result.setCode(code);
        result.setMsg(msg);
        result.setData(data);
        return result;
    }
}
