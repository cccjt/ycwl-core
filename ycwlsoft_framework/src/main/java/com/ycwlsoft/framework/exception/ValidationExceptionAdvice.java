package com.ycwlsoft.framework.exception;

import com.ycwlsoft.framework.config.Result;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.ValidationException;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** 可选 Jakarta Validation 异常处理；缺少 API 时不加载此类型。 */
@RestControllerAdvice
@Order(Ordered.LOWEST_PRECEDENCE - 1)
public class ValidationExceptionAdvice {
    /** 约束集合可能为空，使用稳定兜底提示避免二次异常。 */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<Result<Void>> constraintViolation(ConstraintViolationException exception,
                                                           HttpServletResponse response) {
        if (response.isCommitted()) return null;
        String message = exception.getConstraintViolations().stream()
                .map(violation -> violation.getMessage()).filter(value -> value != null && !value.isBlank())
                .sorted().findFirst().orElse("校验未通过");
        return ResponseEntity.badRequest().body(Result.error(400, "请求参数不正确：" + message));
    }

    /** 只公开校验失败事实，不暴露验证器内部异常信息。 */
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<Result<Void>> validationFailure(ValidationException exception, HttpServletResponse response) {
        if (response.isCommitted()) return null;
        return ResponseEntity.badRequest().body(Result.error(400, "请求参数不正确"));
    }
}
