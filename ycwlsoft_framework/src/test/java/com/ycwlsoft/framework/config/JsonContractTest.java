package com.ycwlsoft.framework.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.boot.autoconfigure.AutoConfigurations;
import org.springframework.boot.autoconfigure.jackson.JacksonAutoConfiguration;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import java.math.BigDecimal;
import java.time.*;
import java.util.Date;
import static org.assertj.core.api.Assertions.*;

/** 固定金额、分页数字、空结果和 UTC 时间的公开 JSON 协议。 */
class JsonContractTest {
    private final ApplicationContextRunner runner = new ApplicationContextRunner().withConfiguration(
            AutoConfigurations.of(JacksonAutoConfiguration.class, FrameworkJsonAutoConfiguration.class));

    @Test
    void decimalsAreStringsLongsRemainNumbersAndDatesUseIsoUtc() {
        runner.run(context -> {
            ObjectMapper mapper = context.getBean(ObjectMapper.class);
            var value = new Payload(new BigDecimal("1234567890.1200"), 9007199254740993L,
                    LocalDateTime.of(2026, 11, 16, 8, 9, 10),
                    OffsetDateTime.parse("2026-11-16T16:09:10+08:00"),
                    Date.from(Instant.parse("2026-11-16T08:09:10Z")));
            var json = mapper.readTree(mapper.writeValueAsBytes(value));
            assertThat(json.get("amount").textValue()).isEqualTo("1234567890.1200");
            assertThat(json.get("total").isIntegralNumber()).isTrue();
            assertThat(json.get("local").textValue()).isEqualTo("2026-11-16T08:09:10");
            assertThat(json.get("offset").textValue()).isEqualTo("2026-11-16T08:09:10Z");
            assertThat(json.get("legacy").textValue()).startsWith("2026-11-16T08:09:10");
            assertThat(mapper.readValue(mapper.writeValueAsBytes(value), Payload.class).amount())
                    .isEqualByComparingTo(value.amount());
        });
    }

    @Test
    void resultKeepsNullDataEvenWhenApplicationOmitsOtherNullProperties() {
        runner.withPropertyValues("spring.jackson.default-property-inclusion=non_null").run(context -> {
            ObjectMapper mapper = context.getBean(ObjectMapper.class);
            var json = mapper.readTree(mapper.writeValueAsBytes(Result.success()));
            assertThat(json.has("data")).isTrue();
            assertThat(json.get("data").isNull()).isTrue();
        });
    }

    @Test
    void projectDatePatternCannotChangeTheSharedIsoUtcContract() {
        runner.withPropertyValues("spring.jackson.date-format=yyyy/MM/dd HH:mm",
                "spring.jackson.time-zone=Asia/Shanghai").run(context -> {
            ObjectMapper mapper = context.getBean(ObjectMapper.class);
            assertThat(mapper.writeValueAsString(Date.from(Instant.parse("2026-11-16T08:09:10Z"))))
                    .contains("2026-11-16T08:09:10");
        });
    }

    record Payload(BigDecimal amount, long total, LocalDateTime local, OffsetDateTime offset, Date legacy) { }
}
