package com.ycwlsoft.framework.validation;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/** Hutool 统一手机号规则及保留的内部校验约定。 */
class ValidationUtilsTest {
    /** 手机号空值不负责必填校验，号码规则直接与 Hutool 保持一致。 */
    @Test void mobilePolicy() {
        MobileValidator validator = new MobileValidator();
        assertTrue(validator.isValid(null, null));
        assertTrue(validator.isValid("", null));
        assertTrue(validator.isValid("13800138000", null));
        assertFalse(validator.isValid("abc", null));
        assertFalse(validator.isValid(" ", null));
    }

    /** 密码分类与 ASCII 名称规则不再依赖含义不清的复杂正则。 */
    @Test void retainedInternalPolicies() {
        assertTrue(ValidationUtils.isPassWord("Abc123"));
        assertTrue(ValidationUtils.isPassWord("abc!12"));
        assertFalse(ValidationUtils.isPassWord("abcdef"));
        assertFalse(ValidationUtils.isPassWord("abcdef "));
        assertFalse(ValidationUtils.isPassWord("汉字abc12"));
        assertTrue(ValidationUtils.isXmlNCName("field_1-name"));
        assertFalse(ValidationUtils.isXmlNCName("field$name"));
        assertFalse(ValidationUtils.isXmlNCName("a:b"));
    }
}
