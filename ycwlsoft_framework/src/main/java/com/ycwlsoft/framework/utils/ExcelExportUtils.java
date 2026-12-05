package com.ycwlsoft.framework.utils;

import cn.hutool.core.bean.BeanUtil;
import cn.hutool.core.util.ReflectUtil;
import cn.hutool.poi.excel.ExcelWriter;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.io.OutputStream;
import java.beans.PropertyDescriptor;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/** 基于 Hutool 的普通 Excel 导出：统一选列顺序、下载头及资源所有权。 */
public final class ExcelExportUtils {
    private static final String XLSX_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    private ExcelExportUtils() { }

    /** 按 columns 的插入顺序导出 Bean 或 Map；键为字段、值为标题，不关闭调用方输出流。 */
    public static void write(OutputStream output, List<?> data, LinkedHashMap<String, String> columns) {
        Objects.requireNonNull(output, "输出流不能为空");
        try (ExcelWriter writer = prepare(data, columns)) {
            writer.flush(output, false);
        }
    }

    /** 完成字段校验和工作簿构建后设置下载头，再写二进制响应；失败直接传播，不追加 JSON。 */
    public static void download(HttpServletResponse response, String fileName, List<?> data,
                                LinkedHashMap<String, String> columns) throws IOException {
        Objects.requireNonNull(response, "响应不能为空");
        if (fileName == null || fileName.isBlank() || fileName.contains("\r") || fileName.contains("\n")) {
            throw new IllegalArgumentException("文件名不能为空或包含换行");
        }
        String name = fileName.endsWith(".xlsx") ? fileName : fileName + ".xlsx";
        try (ExcelWriter writer = prepare(data, columns)) {
            response.setContentType(XLSX_CONTENT_TYPE);
            response.setHeader("Content-Disposition", "attachment; filename=\"export.xlsx\"; filename*=UTF-8''"
                    + URLEncoder.encode(name, StandardCharsets.UTF_8).replace("+", "%20"));
            writer.flush(response.getOutputStream(), false);
        }
    }

    /** 预先完成投影，拒绝未知字段，并保证空数据仍有完整表头。 */
    private static ExcelWriter prepare(List<?> data, LinkedHashMap<String, String> columns) {
        Objects.requireNonNull(data, "导出数据不能为空");
        if (columns == null || columns.isEmpty()) {
            throw new IllegalArgumentException("必须显式选择导出字段");
        }
        LinkedHashMap<String, String> selected = new LinkedHashMap<>(columns);
        selected.forEach((field, title) -> {
            if (field == null || field.isBlank() || title == null || title.isBlank()) {
                throw new IllegalArgumentException("导出字段和标题不能为空");
            }
        });
        List<List<Object>> rows = new ArrayList<>(data.size());
        for (Object item : data) {
            if (item == null) throw new IllegalArgumentException("导出行不能为空");
            List<Object> row = new ArrayList<>(selected.size());
            for (String field : selected.keySet()) {
                if (item instanceof Map<?, ?> values) {
                    if (!values.containsKey(field)) throw new IllegalArgumentException("未知导出字段: " + field);
                    row.add(values.get(field));
                } else {
                    // 只读取被选中的 JavaBean 属性，支持继承与计算属性，避免触发无关 getter。
                    PropertyDescriptor property = BeanUtil.getPropertyDescriptor(item.getClass(), field);
                    if (property == null || property.getReadMethod() == null) {
                        throw new IllegalArgumentException("未知或不可读导出属性: " + field);
                    }
                    row.add(ReflectUtil.invoke(item, property.getReadMethod()));
                }
            }
            rows.add(row);
        }
        ExcelWriter writer = new ExcelWriter(true);
        try {
            writer.writeHeadRow(selected.values());
            rows.forEach(writer::writeRow);
            return writer;
        } catch (RuntimeException | Error failure) {
            try { writer.close(); } catch (RuntimeException closeFailure) { failure.addSuppressed(closeFailure); }
            throw failure;
        }
    }
}
