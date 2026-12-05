package com.ycwlsoft.framework.utils;

import com.google.common.net.InternetDomainName;
import java.net.IDN;
import java.net.URI;
import java.util.Objects;

/** URL 中可注册域名提取；普通 URL 操作直接使用 Hutool URLUtil。 */
public final class UrlUtil {
    private UrlUtil() { }

    /** 根据公共后缀表返回顶级私有域名；IP、localhost、裸后缀和无效 URL 均拒绝。 */
    public static String getDomain(String url) {
        Objects.requireNonNull(url, "URL不能为空");
        String host = URI.create(url).getHost();
        if (host == null || host.isBlank()) throw new IllegalArgumentException("URL必须包含有效主机名");
        InternetDomainName domain = InternetDomainName.from(IDN.toASCII(host));
        if (!domain.isUnderPublicSuffix()) throw new IllegalArgumentException("主机名没有可注册域名");
        return domain.topPrivateDomain().toString();
    }
}
