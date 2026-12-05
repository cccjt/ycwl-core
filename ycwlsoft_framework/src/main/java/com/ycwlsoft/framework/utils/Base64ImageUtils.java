package com.ycwlsoft.framework.utils;

import java.io.File;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Base64;
import java.util.Locale;
import java.util.Map;

/** 仅保留图片 Data URI 到临时文件的组合流程；普通 Base64 文件编解码直接使用 Hutool。 */
public final class Base64ImageUtils {
    private static final Map<String, String> IMAGE_SUFFIXES = Map.of(
            "image/jpeg", ".jpg", "image/jpg", ".jpg", "image/png", ".png",
            "image/gif", ".gif", "image/webp", ".webp", "image/bmp", ".bmp");

    private Base64ImageUtils() { }

    /** 保存标准 Base64 或受支持图片 Data URI；成功后由调用方删除文件，失败自动清理。 */
    public static File base64ToTempFile(String content, String prefix, String suffix) {
        if (content == null || content.isBlank()) throw new IllegalArgumentException("Base64图片不能为空");
        String payload = content;
        if (content.startsWith("data:")) {
            getFileExtensionFromBase64(content);
            payload = content.substring(content.indexOf(',') + 1);
        }
        // 先严格解码，再创建文件，避免坏输入留下空文件。
        byte[] bytes = Base64.getDecoder().decode(payload);
        if (bytes.length == 0) throw new IllegalArgumentException("图片数据不能为空");
        Path file = null;
        try {
            file = Files.createTempFile(prefix, suffix);
            Files.write(file, bytes);
            return file.toFile();
        } catch (IOException failure) {
            if (file != null) {
                try { Files.deleteIfExists(file); } catch (IOException cleanup) { failure.addSuppressed(cleanup); }
            }
            throw new UncheckedIOException("Base64图片临时文件创建失败", failure);
        }
    }

    /** 根据明确声明的图片 MIME 返回扩展名；不把未知类型猜测为 JPEG。 */
    public static String getFileExtensionFromBase64(String content) {
        if (content == null || !content.startsWith("data:")) throw new IllegalArgumentException("必须提供图片Data URI");
        int separator = content.indexOf(";base64,");
        if (separator < 0) throw new IllegalArgumentException("图片Data URI必须使用Base64编码");
        String suffix = IMAGE_SUFFIXES.get(content.substring(5, separator).toLowerCase(Locale.ROOT));
        if (suffix == null) throw new IllegalArgumentException("不支持的图片MIME类型");
        return suffix;
    }

    /** 按 Data URI 声明的 MIME 创建临时文件；不会验证文件内容是否为真实图片。 */
    public static File base64ToTempFileAuto(String content) {
        return base64ToTempFile(content, "ycwl-image-", getFileExtensionFromBase64(content));
    }
}
