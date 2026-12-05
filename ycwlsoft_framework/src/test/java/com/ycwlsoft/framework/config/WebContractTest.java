package com.ycwlsoft.framework.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ycwlsoft.framework.exception.GlobalException;
import com.ycwlsoft.framework.exception.ServiceException;
import com.ycwlsoft.framework.exception.ValidationExceptionAdvice;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** 验证统一响应字段及实际 HTTP 状态，而非仅检查响应体。 */
class WebContractTest {
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new DemoController())
            .setControllerAdvice(new GlobalException(), new ValidationExceptionAdvice()).build();

    @Test
    void resultUsesMsgAndPreservesNullData() throws Exception {
        var json = new ObjectMapper().readTree(new ObjectMapper().writeValueAsString(Result.success()));
        assertThat(json.has("msg")).isTrue();
        assertThat(json.has("message")).isFalse();
        assertThat(json.has("data")).isTrue();
        assertThat(json.get("code").intValue()).isZero();
    }

    @Test
    void missingParameterReturnsHttp400() throws Exception {
        mvc.perform(get("/required")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.msg").exists());
    }

    @Test
    void unexpectedErrorDoesNotExposeExceptionMessage() throws Exception {
        mvc.perform(get("/failure")).andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.msg").value("系统错误，请稍后重试"));
    }

    @Test
    void businessFailureUsesHttp400AndBusinessCode() throws Exception {
        mvc.perform(get("/business")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value(1001))
                .andExpect(jsonPath("$.msg").value("状态不允许此操作"));
    }

    @Test
    void plainTextResponseIsNotWrapped() throws Exception {
        mvc.perform(get("/text")).andExpect(status().isOk())
                .andExpect(content().string("ready"));
    }

    @Test
    void frameworkErrorsUseRealHttpStatusAndUniformBody() throws Exception {
        mvc.perform(post("/text")).andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.msg").exists());
        mvc.perform(post("/input").contentType(MediaType.TEXT_PLAIN).content("bad"))
                .andExpect(status().isUnsupportedMediaType()).andExpect(jsonPath("$.msg").exists());
        mvc.perform(post("/input").contentType(MediaType.APPLICATION_JSON).content("{"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.msg").value("请求正文格式不正确"));
        mvc.perform(post("/input").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\"}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.msg").value("请求参数不正确：名称不能为空"));
        mvc.perform(get("/missing")).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.msg").value("请求地址不存在"));
    }

    @Test
    void explicitBusinessHttpStatusIsUsed() throws Exception {
        mvc.perform(get("/conflict")).andExpect(status().isConflict());
    }

    @Test
    void committedDownloadIsNotCorruptedByAnErrorJsonBody() throws Exception {
        mvc.perform(get("/download-failure")).andExpect(status().isOk())
                .andExpect(content().bytes(new byte[]{1, 2, 3}));
    }

    @Test
    void emptyConstraintViolationSetStillReturnsAValidationError() throws Exception {
        mvc.perform(get("/constraint")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.msg").value("请求参数不正确：校验未通过"));
    }

    /** 使用真实 MVC 参数解析和异常分发验证契约。 */
    @RestController
    static class DemoController {
        @GetMapping("/required")
        public Result<String> required(@RequestParam("name") String name) { return Result.success(name); }
        @GetMapping("/failure")
        public Result<Void> failure() { throw new IllegalStateException("secret-internal-address"); }
        @GetMapping("/business")
        public Result<Void> business() { throw new ServiceException(1001, "状态不允许此操作"); }
        @GetMapping(value = "/text", produces = MediaType.TEXT_PLAIN_VALUE)
        public String text() { return "ready"; }
        @PostMapping(value = "/input", consumes = MediaType.APPLICATION_JSON_VALUE)
        public Result<Input> input(@Valid @RequestBody Input input) { return Result.success(input); }
        @GetMapping("/conflict")
        public Result<Void> conflict() { throw new ServiceException(1002, 409, "记录已变化"); }
        @GetMapping("/download-failure")
        public void brokenDownload(HttpServletResponse response) throws IOException {
            response.setContentType(MediaType.APPLICATION_OCTET_STREAM_VALUE);
            response.getOutputStream().write(new byte[]{1, 2, 3});
            response.flushBuffer();
            throw new IllegalStateException("download interrupted");
        }
        @GetMapping("/constraint")
        public Result<Void> constraint() {
            throw new jakarta.validation.ConstraintViolationException(java.util.Set.of());
        }
    }

    /** 实际通过 MVC 执行 Bean Validation。 */
    record Input(@NotBlank(message = "名称不能为空") String name) { }
}
