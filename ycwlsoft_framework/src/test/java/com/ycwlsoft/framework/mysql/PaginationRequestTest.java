package com.ycwlsoft.framework.mysql;

import com.ycwlsoft.framework.config.Result;
import com.ycwlsoft.framework.exception.GlobalException;
import jakarta.validation.Valid;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** 用真实 GET 参数绑定和 JSON 反序列化保护短字段分页契约。 */
class PaginationRequestTest {
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new PageController())
            .setControllerAdvice(new GlobalException()).build();

    @Test
    void queryParametersUsePageAndSize() throws Exception {
        mvc.perform(get("/page").param("page", "3").param("size", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.page").value(3))
                .andExpect(jsonPath("$.data.pageSize").value(20));
    }

    @Test
    void jsonParametersUsePageAndSize() throws Exception {
        mvc.perform(post("/page").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"page\":4,\"size\":50}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.page").value(4))
                .andExpect(jsonPath("$.data.pageSize").value(50));
    }

    @Test
    void invalidQueryCannotReachDatabase() throws Exception {
        mvc.perform(get("/page").param("page", "0")).andExpect(status().isBadRequest());
        mvc.perform(get("/page").param("size", "201")).andExpect(status().isBadRequest());
    }

    /** 仅测试绑定与转换，不连接数据库。 */
    @RestController
    static class PageController {
        @GetMapping("/page")
        public Result<PageResult<Integer>> query(@Valid @ModelAttribute BasePageParam params) {
            return Result.success(PageResult.from(MyBatisUtils.<Integer>buildPage(params)));
        }

        @PostMapping("/page")
        public Result<PageResult<Integer>> body(@Valid @RequestBody BasePageParam params) {
            return query(params);
        }
    }
}
