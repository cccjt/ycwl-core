package com.ycwlsoft.framework.utils;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.io.RandomAccessReadBuffer;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.Objects;

/** PDF 文本提取，解析失败保留原始原因。 */
public final class PdfUtils {
    private PdfUtils() { }

    /** 提取已打开文档的文本，文档仍由调用方关闭。 */
    public static String getText(PDDocument document) {
        Objects.requireNonNull(document, "PDF文档不能为空");
        try {
            return new PDFTextStripper().getText(document);
        } catch (IOException e) {
            throw new UncheckedIOException("PDF文本提取失败", e);
        }
    }

    /** 使用 PDFBox 3 解析输入；关闭内部缓冲和文档，保留调用方输入流。 */
    public static String readPdf(InputStream input) {
        Objects.requireNonNull(input, "输入流不能为空");
        try (RandomAccessReadBuffer buffer = new RandomAccessReadBuffer(input);
             PDDocument document = Loader.loadPDF(buffer)) {
            return getText(document);
        } catch (IOException e) {
            throw new UncheckedIOException("PDF解析失败", e);
        }
    }
}
