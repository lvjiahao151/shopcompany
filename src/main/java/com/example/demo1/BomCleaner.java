package com.example.demo1;

import java.io.*;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;

public class BomCleaner {

    /**
     * 检查文件是否包含 BOM
     */
    public static boolean hasBom(File file) throws IOException {
        try (FileInputStream fis = new FileInputStream(file)) {
            byte[] bom = new byte[3];
            if (fis.read(bom) >= 3) {
                // 检查 UTF-8 BOM: EF BB BF
                return bom[0] == (byte) 0xEF &&
                        bom[1] == (byte) 0xBB &&
                        bom[2] == (byte) 0xBF;
            }
        }
        return false;
    }

    /**
     * 移除文件的 BOM
     */
    public static boolean removeBom(File file) throws IOException {
        byte[] bom = new byte[3];
        try (FileInputStream fis = new FileInputStream(file)) {
            int read = fis.read(bom);
            if (read < 3) {
                return false;
            }

            // 检查是否是 BOM
            if (bom[0] == (byte) 0xEF && bom[1] == (byte) 0xBB && bom[2] == (byte) 0xBF) {
                // 读取剩余内容
                byte[] content = new byte[(int) file.length() - 3];
                fis.read(content);

                // 写入无 BOM 的内容
                try (FileOutputStream fos = new FileOutputStream(file)) {
                    fos.write(content);
                }
                return true;
            }
        }
        return false;
    }

    /**
     * 递归清理目录中的所有文件
     */
    public static void cleanDirectory(String directoryPath) throws IOException {
        Path startPath = Paths.get(directoryPath);
        Files.walkFileTree(startPath, new SimpleFileVisitor<Path>() {
            @Override
            public FileVisitResult visitFile(Path file, BasicFileAttributes attrs) throws IOException {
                if (file.toString().endsWith(".java") ||
                        file.toString().endsWith(".xml") ||
                        file.toString().endsWith(".properties")) {
                    File f = file.toFile();
                    if (hasBom(f)) {
                        if (removeBom(f)) {
                            System.out.println("✓ 已清理: " + file);
                        }
                    }
                }
                return FileVisitResult.CONTINUE;
            }
        });
    }

    public static void main(String[] args) {
        try {
            String path = args.length > 0 ? args[0] : "src/main/java";
            System.out.println("开始清理 BOM 字符，目录: " + path);
            cleanDirectory(path);
            System.out.println("清理完成！");
        } catch (Exception e) {
            System.err.println("清理失败: " + e.getMessage());
            e.printStackTrace();
        }
    }
}