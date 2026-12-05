package com.ycwlsoft.framework.utils;

import cn.hutool.core.util.StrUtil;
import cn.hutool.poi.word.Word07Writer;
import org.apache.poi.hwpf.extractor.WordExtractor;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.ParagraphAlignment;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.springframework.web.multipart.MultipartFile;

import java.awt.Font;
import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Base64;
import java.util.Locale;
import java.util.Objects;

/** Word 排版和文档内容提取；基础 Word 写入继续使用 Hutool。 */
public class WordUtils extends Word07Writer {
    /** 保留统一文字上移排版约定，其余字体属性与 Hutool 一致。 */
    @Override
    public Word07Writer addText(ParagraphAlignment align, Font font, String... texts) {
        XWPFParagraph paragraph = getDoc().createParagraph();
        if (align != null) paragraph.setAlignment(align);
        if (texts != null) {
            for (String text : texts) {
                XWPFRun run = paragraph.createRun();
                run.setText(text);
                if (font != null) {
                    run.setFontFamily(font.getFamily());
                    run.setFontSize(font.getSize());
                    run.setBold(font.isBold());
                    run.setItalic(font.isItalic());
                    run.setTextPosition(20);
                }
            }
        }
        return this;
    }

    /** 添加包含回车的独立段落。 */
    public void addCarriageReturn() {
        getDoc().createParagraph().createRun().addCarriageReturn();
    }

    /** 以首行为居中标题生成 DOCX 并返回 Base64，失败直接传播。 */
    public static String markBase64Word(String content) {
        return Base64.getEncoder().encodeToString(render(content, 18));
    }

    /** 生成文件信息；文件交给调用方使用并负责删除。 */
    public record GenerateWord(String wordName, String wordPath) { }

    /** 生成随机临时 DOCX 文件；成功后由调用方删除，失败不遗留半成品。 */
    public static GenerateWord markWordFile(String content) {
        byte[] bytes = render(content, 16);
        Path path = null;
        try {
            path = Files.createTempFile("ycwl-word-", ".docx");
            Files.write(path, bytes);
            return new GenerateWord(content.replace("*", "").split("\\R", -1)[0], path.toString());
        } catch (IOException failure) {
            if (path != null) {
                try { Files.deleteIfExists(path); } catch (IOException cleanup) { failure.addSuppressed(cleanup); }
            }
            throw new UncheckedIOException("Word文件生成失败", failure);
        }
    }

    /** 首行标题、后续正文的统一版式，关闭工具创建的 Writer。 */
    private static byte[] render(String content, int titleSize) {
        if (content == null || content.isBlank()) throw new IllegalArgumentException("Word内容不能为空");
        try (WordUtils writer = new WordUtils()) {
            String[] lines = content.replace("*", "").split("\\R", -1);
            writer.addText(ParagraphAlignment.CENTER, new Font("宋体", Font.BOLD, titleSize), lines[0]);
            writer.addText(ParagraphAlignment.LEFT, null, "");
            for (int i = 1; i < lines.length; i++) {
                if (StrUtil.isNotBlank(lines[i])) {
                    writer.addText(ParagraphAlignment.LEFT, new Font("宋体", Font.PLAIN, 14), lines[i]);
                }
            }
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            writer.flush(output);
            return output.toByteArray();
        }
    }

    /** 读取 DOC/DOCX，不关闭调用方输入流；扩展名不区分大小写。 */
    public static String readWord(InputStream input, String suffix) throws IOException {
        Objects.requireNonNull(input, "输入流不能为空");
        InputStream borrowed = borrowed(input);
        if ("doc".equalsIgnoreCase(suffix)) {
            try (WordExtractor extractor = new WordExtractor(borrowed)) {
                return extractor.getText();
            }
        }
        if ("docx".equalsIgnoreCase(suffix)) {
            try (XWPFDocument document = new XWPFDocument(borrowed);
                 XWPFWordExtractor extractor = new XWPFWordExtractor(document)) {
                return extractor.getText();
            }
        }
        throw new IllegalArgumentException("仅支持doc和docx文件");
    }

    /** 读取上传的 Word/PDF；工具负责关闭自行打开的上传流。 */
    public static String getFileText(MultipartFile file) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("文件不能为空");
        String suffix = suffix(file.getOriginalFilename());
        try (InputStream input = file.getInputStream()) {
            return readDocument(input, suffix);
        } catch (IOException e) {
            throw new UncheckedIOException("文件解析失败", e);
        }
    }

    /** 读取磁盘 Word/PDF；不吞掉坏文件及不支持格式错误。 */
    public static String getFileText(File file) {
        Objects.requireNonNull(file, "文件不能为空");
        String suffix = suffix(file.getName());
        try (InputStream input = Files.newInputStream(file.toPath())) {
            return readDocument(input, suffix);
        } catch (IOException e) {
            throw new UncheckedIOException("文件解析失败", e);
        }
    }

    /** 根据已验证扩展名提取文本。 */
    private static String readDocument(InputStream input, String suffix) throws IOException {
        return "pdf".equals(suffix) ? PdfUtils.readPdf(input) : readWord(input, suffix);
    }

    /** 先验证扩展名，避免错误输入创建临时文件或打开流。 */
    private static String suffix(String fileName) {
        if (fileName == null || fileName.lastIndexOf('.') < 0) throw new IllegalArgumentException("文件缺少扩展名");
        String suffix = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        if (!suffix.equals("doc") && !suffix.equals("docx") && !suffix.equals("pdf")) {
            throw new IllegalArgumentException("仅支持doc、docx和pdf文件");
        }
        return suffix;
    }

    /** 按页生成 PNG，使用方需自行提供 Aspose.Words；不关闭输入流。 */
    public static ArrayList<ByteArrayOutputStream> wordToImage(InputStream input) {
        Objects.requireNonNull(input, "输入流不能为空");
        try {
            Class<?> documentClass = Class.forName("com.aspose.words.Document");
            Class<?> formatClass = Class.forName("com.aspose.words.SaveFormat");
            Class<?> optionsClass = Class.forName("com.aspose.words.ImageSaveOptions");
            Class<?> saveOptionsClass = Class.forName("com.aspose.words.SaveOptions");
            Object options = optionsClass.getConstructor(int.class).newInstance(formatClass.getField("PNG").getInt(null));
            Object document = documentClass.getConstructor(InputStream.class).newInstance(borrowed(input));
            int count = (int) documentClass.getMethod("getPageCount").invoke(document);
            ArrayList<ByteArrayOutputStream> outputs = new ArrayList<>(count);
            for (int i = 0; i < count; i++) {
                Object page = documentClass.getMethod("extractPages", int.class, int.class).invoke(document, i, 1);
                ByteArrayOutputStream output = new ByteArrayOutputStream();
                documentClass.getMethod("save", OutputStream.class, saveOptionsClass).invoke(page, output, options);
                outputs.add(output);
            }
            return outputs;
        } catch (ClassNotFoundException e) {
            throw new IllegalStateException("Word转图片需要使用方提供aspose-words依赖及许可证", e);
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException("Word转图片失败，请检查Aspose版本和文档内容", e);
        }
    }

    /** 从标准 Base64 直接提取 Word/PDF 文本，不落地临时文件。 */
    public static String base64FileToContent(String base64Content, String fileName) {
        String suffix = suffix(fileName);
        if (base64Content == null || base64Content.isBlank()) throw new IllegalArgumentException("Base64内容不能为空");
        try (InputStream input = new ByteArrayInputStream(Base64.getDecoder().decode(base64Content))) {
            return readDocument(input, suffix);
        } catch (IOException e) {
            throw new UncheckedIOException("Base64文件解析失败", e);
        }
    }

    /** 将关闭操作留给原始流持有者，同时允许解析器释放自身资源。 */
    private static InputStream borrowed(InputStream input) {
        return new FilterInputStream(input) {
            @Override public void close() { /* 调用方负责原始输入流生命周期。 */ }
        };
    }
}
