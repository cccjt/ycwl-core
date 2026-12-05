package com.ycwlsoft.framework.xss;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.safety.Safelist;

/** 仅供显式富文本字段使用的统一清理策略，不改写请求参数、头部或普通文本。 */
public final class XssUtil {
    private XssUtil() { }

    /** 保留基础富文本结构及安全协议；删除事件、脚本、任意 style 与相对资源地址。 */
    public static String clean(String content) {
        if (content == null) return null;
        return Jsoup.clean(content, "", Safelist.relaxed(), new Document.OutputSettings().prettyPrint(false));
    }
}
