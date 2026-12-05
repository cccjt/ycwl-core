package com.ycwlsoft.framework.exception;

import com.ycwlsoft.framework.config.Result;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.BindException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** 统一异常响应及实际 HTTP 状态；服务器细节仅写入服务端日志。 */
@RestControllerAdvice
@Slf4j
public class GlobalException extends ResponseEntityExceptionHandler {
    private static final String SYSTEM_ERROR = "系统错误，请稍后重试";

    /** 复用 Spring 的状态与协议头，同时将默认错误体转换为统一 Result。 */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception exception, Object body, HttpHeaders headers,
                                                              HttpStatusCode status, WebRequest request) {
        String message = publicMessage(exception, status);
        if (status.is5xxServerError()) {
            log.error("请求处理发生系统异常", exception);
        }
        return super.handleExceptionInternal(exception, Result.error(status.value(), message), headers, status, request);
    }

    /** 明确的业务错误保留业务码和提示，服务器错误仍隐藏内部细节。 */
    @ExceptionHandler(ServiceException.class)
    public ResponseEntity<Result<Void>> serviceExceptionHandler(ServiceException exception, HttpServletResponse response) {
        String message = exception.getMessage();
        if (exception.getHttpStatus() >= 500) {
            log.error("业务处理发生系统异常", exception);
            message = SYSTEM_ERROR;
        }
        // 已发送的下载或流式响应不能再追加 JSON 错误体。
        if (response.isCommitted()) return null;
        return ResponseEntity.status(exception.getHttpStatus()).body(Result.error(exception.getCode(), message));
    }

    /** 兼容表单绑定校验，并处理没有字段级错误的对象校验。 */
    @ExceptionHandler(BindException.class)
    public ResponseEntity<Result<Void>> bindExceptionHandler(BindException exception, HttpServletResponse response) {
        if (response.isCommitted()) return null;
        return badRequest(validationMessage(exception.getBindingResult()));
    }

    /** 未分类异常始终返回 500，不依赖环境名称决定是否泄露细节。 */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Result<Void>> defaultExceptionHandler(Exception exception, HttpServletResponse response) {
        log.error("请求处理发生系统异常", exception);
        if (response.isCommitted()) return null;
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Result.error(500, SYSTEM_ERROR));
    }

    /** 对客户端错误选择稳定提示，不直接透传框架异常的 message。 */
    private String publicMessage(Exception exception, HttpStatusCode status) {
        if (status.is5xxServerError()) return SYSTEM_ERROR;
        if (exception instanceof MethodArgumentNotValidException invalid) {
            return validationMessage(invalid.getBindingResult());
        }
        if (exception instanceof HttpMessageNotReadableException) return "请求正文格式不正确";
        if (exception instanceof MissingServletRequestParameterException missing) {
            return "请求参数缺失：" + missing.getParameterName();
        }
        return switch (status.value()) {
            case 400 -> "请求参数不正确";
            case 404 -> "请求地址不存在";
            case 405 -> "请求方法不支持";
            case 406 -> "不支持的响应类型";
            case 413 -> "上传内容超过大小限制";
            case 415 -> "请求内容类型不支持";
            default -> "请求处理失败";
        };
    }

    /** 区分类型绑定失败与公开校验文案，避免返回被拒绝的原始值。 */
    private String validationMessage(BindingResult bindingResult) {
        return bindingResult.getAllErrors().stream().findFirst().map(error -> {
            if (error instanceof FieldError field && field.isBindingFailure()) {
                return "请求参数类型不正确";
            }
            String message = error.getDefaultMessage();
            return message == null || message.isBlank() ? "请求参数不正确" : "请求参数不正确：" + message;
        }).orElse("请求参数不正确");
    }

    /** 参数错误统一使用 HTTP 400。 */
    private ResponseEntity<Result<Void>> badRequest(String message) {
        return ResponseEntity.badRequest().body(Result.error(400, message));
    }
}
