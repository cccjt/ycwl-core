package com.ycwlsoft.framework.utils;

import com.vladsch.flexmark.ext.abbreviation.AbbreviationExtension;
import com.vladsch.flexmark.ext.admonition.AdmonitionExtension;
import com.vladsch.flexmark.ext.anchorlink.AnchorLinkExtension;
import com.vladsch.flexmark.ext.autolink.AutolinkExtension;
import com.vladsch.flexmark.ext.definition.DefinitionExtension;
import com.vladsch.flexmark.ext.emoji.EmojiExtension;
import com.vladsch.flexmark.ext.footnotes.FootnoteExtension;
import com.vladsch.flexmark.ext.gfm.strikethrough.StrikethroughExtension;
import com.vladsch.flexmark.ext.gfm.tasklist.TaskListExtension;
import com.vladsch.flexmark.ext.tables.TablesExtension;
import com.vladsch.flexmark.ext.toc.TocExtension;
import com.vladsch.flexmark.ext.typographic.TypographicExtension;
import com.vladsch.flexmark.ext.wikilink.WikiLinkExtension;
import com.vladsch.flexmark.html.HtmlRenderer;
import com.vladsch.flexmark.parser.Parser;
import com.vladsch.flexmark.util.data.MutableDataSet;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Arrays;

/**
 * Markdown工具类，提供Markdown转换为HTML的功能
 */
public class MarkdownUtil {

    /**
     * 将Markdown文本转换为HTML
     *
     * @param markdown Markdown文本
     * @return 转换后的HTML文本
     */
    public static String markdownToHtml(String markdown) {
        // 设置解析选项，启用所有常用扩展
        MutableDataSet options = new MutableDataSet();

        // 添加所有常用扩展
        options.set(Parser.EXTENSIONS, Arrays.asList(
                // GitHub风格Markdown扩展
                TablesExtension.create(),
                StrikethroughExtension.create(),
                TaskListExtension.create(),
                AutolinkExtension.create(),

                // 其他有用的扩展
                AbbreviationExtension.create(),
                AnchorLinkExtension.create(),
                DefinitionExtension.create(),
                EmojiExtension.create(),
                FootnoteExtension.create(),
                TocExtension.create(),
                TypographicExtension.create(),
                WikiLinkExtension.create(),
                AdmonitionExtension.create()
        ));

        // 配置HTML渲染选项
        options.set(HtmlRenderer.SOFT_BREAK, "<br />\n"); // 软换行转换为HTML换行
        options.set(HtmlRenderer.GENERATE_HEADER_ID, true); // 为标题生成ID
        options.set(HtmlRenderer.RENDER_HEADER_ID, true); // 渲染标题ID
        options.set(HtmlRenderer.FENCED_CODE_LANGUAGE_CLASS_PREFIX, "language-"); // 代码块语言类前缀
        options.set(HtmlRenderer.FENCED_CODE_NO_LANGUAGE_CLASS, "language-text"); // 无语言代码块类

        // 创建解析器和渲染器
        com.vladsch.flexmark.parser.Parser parser = com.vladsch.flexmark.parser.Parser.builder(options).build();
        com.vladsch.flexmark.html.HtmlRenderer renderer = com.vladsch.flexmark.html.HtmlRenderer.builder(options).build();

        // 解析Markdown并渲染为HTML
        com.vladsch.flexmark.util.ast.Node document = parser.parse(markdown);

        // 添加基本样式
        String html = renderer.render(document);
        return html;
    }


    /**
     * 将Markdown文本转换为Word文档（使用Aspose.Words）
     * 注意：此方法需要项目中添加aspose-words依赖
     *
     * @param markdown   Markdown文本
     * @param outputPath 输出Word文档的路径
     */
    public static void markdownToWordWithAspose(String markdown, String outputPath) {
        try {
            // 直接从内存导入 HTML，异常路径也不会遗留临时文件。
            Class<?> documentClass = Class.forName("com.aspose.words.Document");
            Class<?> saveFormatClass = Class.forName("com.aspose.words.SaveFormat");
            String html = markdownToStyledHtml(markdown.replaceAll("&emsp;|&ensp;|&thinsp;", ""));
            html = html.replaceFirst("<h1([^>]*)>", "<h1$1 style=\"text-align: center;\">");
            try (java.io.InputStream input = new java.io.ByteArrayInputStream(html.getBytes(StandardCharsets.UTF_8))) {
                Object document = documentClass.getConstructor(java.io.InputStream.class).newInstance(input);
                int format = saveFormatClass.getField("DOCX").getInt(null);
                documentClass.getMethod("save", String.class, int.class).invoke(document, outputPath, format);
            }
        } catch (ClassNotFoundException e) {
            throw new IllegalStateException("Markdown转Word需要使用方提供aspose-words依赖及许可证", e);
        } catch (Exception e) {
            throw new IllegalStateException("Markdown转换Word失败", e);
        }
    }

    /**
     * 使用 flexmark 将Markdown文本转换为带样式的HTML
     *
     * @param markdown Markdown文本
     * @return 带有CSS样式的完整HTML文档
     */
    public static String markdownToStyledHtml(String markdown) {
        // 获取基本HTML内容
        String htmlContent = markdownToHtml(markdown);

        // 构建完整的HTML文档，包含CSS样式
        StringBuilder styledHtml = new StringBuilder();
        styledHtml.append("<!DOCTYPE html>\n");
        styledHtml.append("<html lang=\"zh-CN\">\n");
        styledHtml.append("<head>\n");
        styledHtml.append("    <meta charset=\"UTF-8\">\n");
        styledHtml.append("    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n");
        styledHtml.append("    <title>Markdown转HTML</title>\n");
        styledHtml.append("    <style>\n");
        styledHtml.append("        body {\n");
        styledHtml.append("            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;\n");
        styledHtml.append("            line-height: 1.6;\n");
        styledHtml.append("            color: #333;\n");
        styledHtml.append("            max-width: 900px;\n");
        styledHtml.append("            margin: 0 auto;\n");
        styledHtml.append("            padding: 20px;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        h1, h2, h3, h4, h5, h6 {\n");
        styledHtml.append("            margin-top: 24px;\n");
        styledHtml.append("            margin-bottom: 16px;\n");
        styledHtml.append("            font-weight: 600;\n");
        styledHtml.append("            line-height: 1.25;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        h1 { font-size: 2em; margin-top: 0; }\n");
        styledHtml.append("        h2 { font-size: 1.5em; border-bottom: 1px solid #eaecef; padding-bottom: 0.3em; }\n");
        styledHtml.append("        h3 { font-size: 1.25em; }\n");
        styledHtml.append("        h4 { font-size: 1em; }\n");
        styledHtml.append("        h5 { font-size: 0.875em; }\n");
        styledHtml.append("        h6 { font-size: 0.85em; color: #6a737d; }\n");
        styledHtml.append("        a { color: #0366d6; text-decoration: none; }\n");
        styledHtml.append("        a:hover { text-decoration: underline; }\n");
        styledHtml.append("        pre {\n");
        styledHtml.append("            background-color: #f6f8fa;\n");
        styledHtml.append("            border-radius: 3px;\n");
        styledHtml.append("            padding: 16px;\n");
        styledHtml.append("            overflow: auto;\n");
        styledHtml.append("            font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;\n");
        styledHtml.append("            font-size: 85%;\n");
        styledHtml.append("            line-height: 1.45;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        code {\n");
        styledHtml.append("            background-color: rgba(27, 31, 35, 0.05);\n");
        styledHtml.append("            border-radius: 3px;\n");
        styledHtml.append("            font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;\n");
        styledHtml.append("            font-size: 85%;\n");
        styledHtml.append("            margin: 0;\n");
        styledHtml.append("            padding: 0.2em 0.4em;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        pre code {\n");
        styledHtml.append("            background-color: transparent;\n");
        styledHtml.append("            border: 0;\n");
        styledHtml.append("            display: inline;\n");
        styledHtml.append("            line-height: inherit;\n");
        styledHtml.append("            margin: 0;\n");
        styledHtml.append("            overflow: visible;\n");
        styledHtml.append("            padding: 0;\n");
        styledHtml.append("            word-wrap: normal;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        blockquote {\n");
        styledHtml.append("            border-left: 0.25em solid #dfe2e5;\n");
        styledHtml.append("            color: #6a737d;\n");
        styledHtml.append("            padding: 0 1em;\n");
        styledHtml.append("            margin: 0 0 16px 0;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        table {\n");
        styledHtml.append("            border-collapse: collapse;\n");
        styledHtml.append("            width: 100%;\n");
        styledHtml.append("            margin-bottom: 16px;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        table th, table td {\n");
        styledHtml.append("            border: 1px solid #dfe2e5;\n");
        styledHtml.append("            padding: 6px 13px;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        table tr {\n");
        styledHtml.append("            background-color: #fff;\n");
        styledHtml.append("            border-top: 1px solid #c6cbd1;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        table tr:nth-child(2n) {\n");
        styledHtml.append("            background-color: #f6f8fa;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        img {\n");
        styledHtml.append("            max-width: 100%;\n");
        styledHtml.append("            box-sizing: content-box;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        hr {\n");
        styledHtml.append("            height: 0.25em;\n");
        styledHtml.append("            padding: 0;\n");
        styledHtml.append("            margin: 24px 0;\n");
        styledHtml.append("            background-color: #e1e4e8;\n");
        styledHtml.append("            border: 0;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        ul, ol {\n");
        styledHtml.append("            padding-left: 2em;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        li + li {\n");
        styledHtml.append("            margin-top: 0.25em;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        .task-list-item {\n");
        styledHtml.append("            list-style-type: none;\n");
        styledHtml.append("        }\n");
        styledHtml.append("        .task-list-item input {\n");
        styledHtml.append("            margin: 0 0.2em 0.25em -1.6em;\n");
        styledHtml.append("            vertical-align: middle;\n");
        styledHtml.append("        }\n");
        styledHtml.append("    </style>\n");
        styledHtml.append("</head>\n");
        styledHtml.append("<body>\n");
        styledHtml.append(htmlContent);
        styledHtml.append("\n</body>\n");
        styledHtml.append("</html>");

        return styledHtml.toString();
    }

    /**
     * 使用 flexmark 将Markdown文件转换为带样式的HTML文件
     *
     * @param markdownFilePath Markdown文件路径
     * @param outputHtmlPath   输出HTML文件路径
     * @throws IOException 如果文件操作出错
     */
    public static void convertMarkdownFileToStyledHtml(String markdownFilePath, String outputHtmlPath) throws
            IOException {
        String markdown = new String(Files.readAllBytes(Paths.get(markdownFilePath)), StandardCharsets.UTF_8);
        String html = markdownToStyledHtml(markdown);
        Files.write(Paths.get(outputHtmlPath), html.getBytes(StandardCharsets.UTF_8));
    }
}