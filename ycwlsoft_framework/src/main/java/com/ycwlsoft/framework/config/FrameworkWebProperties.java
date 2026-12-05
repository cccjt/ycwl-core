package com.ycwlsoft.framework.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import java.util.List;

/** 跨域来源和凭据是项目级参数，默认不信任任何跨域来源。 */
@Getter
@Setter
@ConfigurationProperties("ycwl.framework.web")
public class FrameworkWebProperties {
    private List<String> allowedOrigins = List.of();
    private boolean allowCredentials = false;
}
