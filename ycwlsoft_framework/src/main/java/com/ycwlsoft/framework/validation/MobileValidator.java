package com.ycwlsoft.framework.validation;

import cn.hutool.core.util.StrUtil;
import cn.hutool.core.lang.Validator;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

/**
 * 手机号验证器
 *
 * @author CCC
 */
public class MobileValidator implements ConstraintValidator<Mobile, String> {

    /** 空值交由 NotBlank 校验，非空值采用 Hutool 中国大陆手机号规则。 */
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        // 如果手机号为空，默认不校验，即校验通过
        if (StrUtil.isEmpty(value)) {
            return true;
        }
        // 校验手机
        return Validator.isMobile(value);
    }

}
