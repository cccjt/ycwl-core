package com.ycwlsoft.framework.utils;

import com.ycwlsoft.framework.xss.XssUtil;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockMultipartFile;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.nio.file.Files;

import static org.junit.jupiter.api.Assertions.*;

/** 文档导出、坏输入与流所有权的回归测试。 */
class DocumentUtilsTest {
    /** 表头顺序必须与选中字段一致，未选中的数据不得泄漏。 */
    @Test void excelUsesOrderedColumnsAndDoesNotCloseOutput() throws Exception {
        LinkedHashMap<String, String> columns = new LinkedHashMap<>();
        columns.put("name", "姓名");
        columns.put("id", "编号");
        TrackingOutput output = new TrackingOutput();
        ExcelExportUtils.write(output, List.of(Map.of("id", 7, "name", "张三", "secret", "hidden")), columns);
        assertFalse(output.closed);
        try (XSSFWorkbook workbook = new XSSFWorkbook(new ByteArrayInputStream(output.toByteArray()))) {
            var sheet = workbook.getSheetAt(0);
            assertEquals("姓名", sheet.getRow(0).getCell(0).getStringCellValue());
            assertEquals("编号", sheet.getRow(0).getCell(1).getStringCellValue());
            assertEquals("张三", sheet.getRow(1).getCell(0).getStringCellValue());
            assertEquals(7, sheet.getRow(1).getCell(1).getNumericCellValue());
            assertEquals(2, sheet.getRow(1).getLastCellNum());
        }
    }

    /** 空数据仍输出表头，坏字段必须在发送响应之前失败。 */
    @Test void excelHeadersAndBadFields() throws Exception {
        var columns = new LinkedHashMap<>(Map.of("name", "姓名"));
        MockHttpServletResponse response = new MockHttpServletResponse();
        ExcelExportUtils.download(response, "名单.xlsx", List.of(), columns);
        assertEquals("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", response.getContentType());
        assertTrue(response.getHeader("Content-Disposition").contains("filename*=UTF-8''"));
        try (XSSFWorkbook workbook = new XSSFWorkbook(new ByteArrayInputStream(response.getContentAsByteArray()))) {
            assertEquals("姓名", workbook.getSheetAt(0).getRow(0).getCell(0).getStringCellValue());
        }
        MockHttpServletResponse bad = new MockHttpServletResponse();
        assertThrows(IllegalArgumentException.class, () -> ExcelExportUtils.download(bad, "bad", List.of(Map.of("other", 1)), columns));
        assertEquals(0, bad.getContentAsByteArray().length);
        assertThrows(IllegalArgumentException.class, () -> ExcelExportUtils.write(new ByteArrayOutputStream(), List.of(), new LinkedHashMap<>()));
    }

    /** 普通 Bean 的继承属性可选列，并且取得响应流之前已设置下载头。 */
    @Test void excelBeanPropertiesAndHeadersBeforeStream() throws Exception {
        LinkedHashMap<String, String> columns = new LinkedHashMap<>();
        columns.put("name", "姓名");
        columns.put("id", "编号");
        MockHttpServletResponse response = new MockHttpServletResponse() {
            @Override public jakarta.servlet.ServletOutputStream getOutputStream() {
                assertNotNull(getHeader("Content-Disposition"));
                assertEquals("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", getContentType());
                return super.getOutputStream();
            }
        };
        ExcelExportUtils.download(response, "名单", List.of(new ExportRow()), columns);
        try (XSSFWorkbook workbook = new XSSFWorkbook(new ByteArrayInputStream(response.getContentAsByteArray()))) {
            assertEquals("张三", workbook.getSheetAt(0).getRow(1).getCell(0).getStringCellValue());
            assertEquals(7, workbook.getSheetAt(0).getRow(1).getCell(1).getNumericCellValue());
        }
    }

    /** 写出失败应传播异常且不关闭调用方流。 */
    @Test void excelPropagatesWriteFailure() {
        TrackingOutput output = new TrackingOutput() {
            @Override public void write(byte[] bytes, int offset, int length) { throw new IllegalStateException("broken output"); }
        };
        assertThrows(RuntimeException.class, () -> ExcelExportUtils.write(output, List.of(), new LinkedHashMap<>(Map.of("id", "编号"))));
        assertFalse(output.closed);
    }

    /** 生成的 Word 可重新解析；调用方输入流仍归调用方管理。 */
    @Test void wordRoundTripAndBadInput() throws Exception {
        byte[] bytes = java.util.Base64.getDecoder().decode(WordUtils.markBase64Word("标题\n正文"));
        TrackingInput input = new TrackingInput(bytes);
        assertTrue(WordUtils.readWord(input, "DOCX").contains("正文"));
        assertFalse(input.closed);
        assertThrows(IllegalArgumentException.class, () -> WordUtils.readWord(new ByteArrayInputStream(bytes), "txt"));
        assertThrows(RuntimeException.class, () -> WordUtils.base64FileToContent("bad!", "x.docx"));
        var generated = WordUtils.markWordFile("标题\n正文");
        var path = java.nio.file.Path.of(generated.wordPath());
        try {
            assertEquals("标题", generated.wordName());
            assertTrue(WordUtils.getFileText(path.toFile()).contains("正文"));
        } finally {
            Files.delete(path);
        }
    }

    /** 非 PDF 内容必须失败，不能静默返回空文本。 */
    @Test void invalidPdfFailsAndLeavesInputOpen() {
        TrackingInput input = new TrackingInput("not a pdf".getBytes(StandardCharsets.UTF_8));
        assertThrows(RuntimeException.class, () -> PdfUtils.readPdf(input));
        assertFalse(input.closed);
    }

    /** PDFBox 3 生成的真实 PDF 可以往返读取，文档关闭不影响输入流所有权。 */
    @Test void pdfRoundTrip() throws Exception {
        ByteArrayOutputStream output = new ByteArrayOutputStream();
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);
            try (PDPageContentStream content = new PDPageContentStream(document, page)) {
                content.beginText();
                content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                content.showText("framework pdf");
                content.endText();
            }
            document.save(output);
        }
        TrackingInput input = new TrackingInput(output.toByteArray());
        assertTrue(PdfUtils.readPdf(input).contains("framework pdf"));
        assertFalse(input.closed);
    }

    /** 上传流由工具自行打开，因此在坏文件异常路径中也必须关闭。 */
    @Test void ownedUploadStreamClosesOnFailure() {
        TrackingInput input = new TrackingInput(new byte[]{1, 2, 3});
        MockMultipartFile file = new MockMultipartFile("file", "bad.docx", "application/octet-stream", new byte[]{1}) {
            @Override public java.io.InputStream getInputStream() { return input; }
        };
        assertThrows(Exception.class, () -> WordUtils.getFileText(file));
        assertTrue(input.closed);
        assertThrows(IllegalArgumentException.class, () -> WordUtils.getFileText(new MockMultipartFile("file", "no-extension", null, new byte[]{1})));
    }

    /** 临时文件内容完整且可由调用方清理；未知 MIME 和坏 Base64 不得静默接受。 */
    @Test void temporaryImageWorkflow() throws Exception {
        var file = Base64ImageUtils.base64ToTempFileAuto("data:image/png;base64,AQID");
        try {
            assertTrue(file.getName().endsWith(".png"));
            assertArrayEquals(new byte[]{1, 2, 3}, Files.readAllBytes(file.toPath()));
        } finally {
            Files.delete(file.toPath());
        }
        assertThrows(IllegalArgumentException.class, () -> Base64ImageUtils.base64ToTempFileAuto("data:image/unknown;base64,AQID"));
        assertThrows(IllegalArgumentException.class, () -> Base64ImageUtils.base64ToTempFileAuto("data:image/png;base64,bad!"));
    }

    /** 公共后缀表支持原正则漏掉的多级后缀，并拒绝没有可注册域名的输入。 */
    @Test void registeredDomainUsesPublicSuffixList() {
        assertEquals("example.co.uk", UrlUtil.getDomain("https://www.example.co.uk/path"));
        assertEquals("example.com.cn", UrlUtil.getDomain("https://api.example.com.cn"));
        assertThrows(IllegalArgumentException.class, () -> UrlUtil.getDomain("https://localhost"));
        assertThrows(IllegalArgumentException.class, () -> UrlUtil.getDomain("https://127.0.0.1"));
        assertThrows(IllegalArgumentException.class, () -> UrlUtil.getDomain("not-a-url"));
    }

    /** Markdown 仍保留表格、换行和样式，缺少可选 Aspose 时错误明确。 */
    @Test void markdownAndOptionalAspose() {
        assertTrue(MarkdownUtil.markdownToHtml("| a | b |\n|---|---|\n| 1 | 2 |").contains("<table>"));
        assertTrue(MarkdownUtil.markdownToStyledHtml("# 标题").contains("<style>"));
        IllegalStateException failure = assertThrows(IllegalStateException.class,
                () -> WordUtils.wordToImage(new ByteArrayInputStream(new byte[0])));
        assertTrue(failure.getMessage().contains("aspose-words"));
    }

    /** 富文本保留基本结构，但不能保留脚本、事件、任意 CSS 或危险 URL。 */
    @Test void richTextPolicyRejectsActiveContent() {
        String html = XssUtil.clean("<p style='background:url(javascript:bad)' onclick='bad()'>ok<script>bad()</script><a href='javascript:bad()'>link</a></p>");
        assertTrue(html.contains("<p>ok"));
        assertFalse(html.contains("style="));
        assertFalse(html.contains("onclick"));
        assertFalse(html.contains("javascript:"));
        assertFalse(html.contains("<script"));
    }

    /** 测试输出流记录关闭动作。 */
    static class TrackingOutput extends ByteArrayOutputStream {
        boolean closed;
        @Override public void close() throws IOException { closed = true; super.close(); }
    }

    /** 测试输入流记录关闭动作。 */
    static class TrackingInput extends ByteArrayInputStream {
        boolean closed;
        TrackingInput(byte[] bytes) { super(bytes); }
        @Override public void close() throws IOException { closed = true; super.close(); }
    }

    /** 模拟继承得到的通用字段。 */
    public static class ExportBase {
        public int getId() { return 7; }
    }

    /** 模拟普通 Bean；私密字段没有进入导出选择。 */
    public static class ExportRow extends ExportBase {
        public String getName() { return "张三"; }
        public String getSecret() { throw new AssertionError("不应读取未选中的属性"); }
    }
}
