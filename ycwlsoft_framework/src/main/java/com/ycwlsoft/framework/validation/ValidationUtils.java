package com.ycwlsoft.framework.validation;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;

/** 仅保留内部校验约定；邮箱、手机、URL 直接使用 Hutool Validator。 */
public final class ValidationUtils {
    private static final Pattern ASCII_XML_NCNAME = Pattern.compile("[A-Za-z_][A-Za-z0-9_.-]*");
    private static final Pattern PASSWORD = Pattern.compile("[\\x21-\\x7e]{6,18}");

    private ValidationUtils() { }

    /** 校验内部使用的 ASCII XML 无冒号名称子集，不包含 Unicode 名称。 */
    public static boolean isXmlNCName(String value) {
        return value != null && ASCII_XML_NCNAME.matcher(value).matches();
    }

    /** 内部密码约定：6—18 位可见 ASCII，大小写字母、数字、符号至少两类。 */
    public static boolean isPassWord(String value) {
        if (value == null || !PASSWORD.matcher(value).matches()) return false;
        boolean lower = false, upper = false, digit = false, symbol = false;
        for (char character : value.toCharArray()) {
            if (character >= 'a' && character <= 'z') lower = true;
            else if (character >= 'A' && character <= 'Z') upper = true;
            else if (character >= '0' && character <= '9') digit = true;
            else symbol = true;
        }
        return (lower ? 1 : 0) + (upper ? 1 : 0) + (digit ? 1 : 0) + (symbol ? 1 : 0) >= 2;
    }

    /** 使用已注册的 Validator 执行分组校验，失败统一抛出约束异常。 */
    public static void validate(Validator validator, Object object, Class<?>... groups) {
        Set<ConstraintViolation<Object>> violations = Objects.requireNonNull(validator, "Validator不能为空")
                .validate(object, groups);
        if (!violations.isEmpty()) throw new ConstraintViolationException(violations);
    }
}
