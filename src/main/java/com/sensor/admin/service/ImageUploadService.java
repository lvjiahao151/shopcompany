package com.sensor.admin.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.util.*;

@Service
public class ImageUploadService {

    // 允许的文件类型
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(".jpg", ".jpeg", ".png", ".gif");
    private static final Set<String> ALLOWED_MIME_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif"
    );

    // 文件大小限制 (2MB)
    private static final long MAX_FILE_SIZE = 2 * 1024 * 1024;

    // 上传目录配置
    private final String uploadDir;

    public ImageUploadService() {
        // 可以在配置文件中配置，这里使用相对路径
        this.uploadDir = System.getProperty("user.dir") + "/uploads/";
        createUploadDirectory();
    }

    /**
     * 创建上传目录
     */
    private void createUploadDirectory() {
        try {
            Path path = Paths.get(uploadDir);
            if (!Files.exists(path)) {
                Files.createDirectories(path);
                System.out.println("创建上传目录: " + uploadDir);
            }

            // 创建缩略图目录
            Path thumbnailPath = Paths.get(uploadDir + "thumbnails/");
            if (!Files.exists(thumbnailPath)) {
                Files.createDirectories(thumbnailPath);
            }
        } catch (IOException e) {
            System.err.println("无法创建上传目录: " + e.getMessage());
        }
    }

    /**
     * 上传图片文件
     * @param file MultipartFile对象
     * @return 上传结果
     */
    public Map<String, Object> uploadImage(MultipartFile file) {
        Map<String, Object> result = new HashMap<>();

        try {
            // 1. 验证文件
            validateFile(file);

            // 2. 生成唯一文件名
            String originalFilename = file.getOriginalFilename();
            String fileExtension = getFileExtension(originalFilename);
            String uniqueFilename = generateUniqueFilename(fileExtension);

            // 3. 保存文件
            Path filePath = Paths.get(uploadDir + uniqueFilename);

            // 使用try-with-resources确保流被关闭
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, filePath, StandardCopyOption.REPLACE_EXISTING);
            }

            // 4. 生成缩略图（可选）
            // String thumbnailPath = generateThumbnail(filePath, uniqueFilename);

            // 5. 返回结果
            result.put("success", true);
            result.put("filename", uniqueFilename);
            result.put("originalName", originalFilename);
            result.put("fileSize", file.getSize());
            result.put("contentType", file.getContentType());

            // 返回可访问的URL（根据实际部署情况调整）
            result.put("url", "/api/uploads/" + uniqueFilename);
            result.put("fullPath", filePath.toString());

            // 创建文件信息记录
            FileInfo fileInfo = new FileInfo(uniqueFilename, originalFilename,
                    file.getContentType(), file.getSize());
            saveFileInfo(fileInfo);

        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }

        return result;
    }

    /**
     * 验证文件
     */
    private void validateFile(MultipartFile file) throws Exception {
        // 检查文件是否为空
        if (file == null || file.isEmpty()) {
            throw new Exception("文件不能为空");
        }

        // 检查文件大小
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new Exception("文件大小不能超过2MB");
        }

        // 检查文件类型
        String contentType = file.getContentType();
        if (!ALLOWED_MIME_TYPES.contains(contentType)) {
            throw new Exception("只支持JPG, PNG, GIF格式的图片");
        }

        // 检查文件扩展名
        String originalFilename = file.getOriginalFilename();
        String extension = getFileExtension(originalFilename).toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new Exception("不支持的文件扩展名: " + extension);
        }

        // 验证图片文件内容（防止恶意文件）
        try {
            BufferedImage image = ImageIO.read(file.getInputStream());
            if (image == null) {
                throw new Exception("无效的图片文件");
            }
        } catch (IOException e) {
            throw new Exception("无法读取图片文件");
        }
    }

    /**
     * 生成唯一文件名
     */
    private String generateUniqueFilename(String extension) {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = UUID.randomUUID().toString().substring(0, 8);
        return timestamp + "_" + random + extension;
    }

    /**
     * 获取文件扩展名
     */
    private String getFileExtension(String filename) {
        if (filename == null || filename.lastIndexOf('.') == -1) {
            return ".jpg"; // 默认扩展名
        }
        return filename.substring(filename.lastIndexOf('.'));
    }

    /**
     * 生成缩略图（可选功能）
     */
    private String generateThumbnail(Path originalPath, String filename) {
        // 这里可以实现缩略图生成逻辑
        // 使用Java的ImageIO或Thumbnailator库
        return null;
    }

    /**
     * 保存文件信息到数据库或文件
     */
    private void saveFileInfo(FileInfo fileInfo) {
        try {
            // 这里可以保存到数据库，现在先保存到JSON文件
            Path infoPath = Paths.get(uploadDir + "file_info.json");
            List<FileInfo> fileInfos = loadFileInfos();
            fileInfos.add(fileInfo);

            // 保存到JSON文件
            String json = new com.google.gson.Gson().toJson(fileInfos);
            Files.write(infoPath, json.getBytes(), StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
        } catch (Exception e) {
            System.err.println("保存文件信息失败: " + e.getMessage());
        }
    }

    /**
     * 加载文件信息
     */
    private List<FileInfo> loadFileInfos() {
        try {
            Path infoPath = Paths.get(uploadDir + "file_info.json");
            if (Files.exists(infoPath)) {
                String json = new String(Files.readAllBytes(infoPath));
                return new com.google.gson.Gson().fromJson(json,
                        new com.google.gson.reflect.TypeToken<List<FileInfo>>(){}.getType());
            }
        } catch (Exception e) {
            System.err.println("加载文件信息失败: " + e.getMessage());
        }
        return new ArrayList<>();
    }

    /**
     * 删除文件
     */
    public boolean deleteFile(String filename) {
        try {
            Path filePath = Paths.get(uploadDir + filename);

            if (Files.exists(filePath)) {
                Files.delete(filePath);

                // 删除缩略图（如果有）
                Path thumbnailPath = Paths.get(uploadDir + "thumbnails/" + filename);
                if (Files.exists(thumbnailPath)) {
                    Files.delete(thumbnailPath);
                }

                // 从文件信息中移除
                removeFileInfo(filename);

                return true;
            }
            return false;
        } catch (IOException e) {
            System.err.println("删除文件失败: " + e.getMessage());
            return false;
        }
    }

    /**
     * 从文件信息中移除记录
     */
    private void removeFileInfo(String filename) {
        try {
            List<FileInfo> fileInfos = loadFileInfos();
            fileInfos.removeIf(info -> info.getFilename().equals(filename));

            Path infoPath = Paths.get(uploadDir + "file_info.json");
            String json = new com.google.gson.Gson().toJson(fileInfos);
            Files.write(infoPath, json.getBytes(), StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING);
        } catch (Exception e) {
            System.err.println("移除文件信息失败: " + e.getMessage());
        }
    }

    /**
     * 清理旧文件（超过30天的文件）
     */
    public void cleanupOldFiles(int daysToKeep) {
        try {
            List<FileInfo> fileInfos = loadFileInfos();
            long cutoffTime = System.currentTimeMillis() - (daysToKeep * 24L * 60 * 60 * 1000);

            for (FileInfo info : fileInfos) {
                if (info.getUploadTime() < cutoffTime) {
                    deleteFile(info.getFilename());
                }
            }
        } catch (Exception e) {
            System.err.println("清理旧文件失败: " + e.getMessage());
        }
    }

    /**
     * 文件信息类
     */
    public static class FileInfo {
        private String filename;
        private String originalName;
        private String contentType;
        private long fileSize;
        private long uploadTime;

        public FileInfo(String filename, String originalName, String contentType, long fileSize) {
            this.filename = filename;
            this.originalName = originalName;
            this.contentType = contentType;
            this.fileSize = fileSize;
            this.uploadTime = System.currentTimeMillis();
        }

        // Getters and Setters
        public String getFilename() { return filename; }
        public String getOriginalName() { return originalName; }
        public String getContentType() { return contentType; }
        public long getFileSize() { return fileSize; }
        public long getUploadTime() { return uploadTime; }

        public void setFilename(String filename) { this.filename = filename; }
        public void setOriginalName(String originalName) { this.originalName = originalName; }
        public void setContentType(String contentType) { this.contentType = contentType; }
        public void setFileSize(long fileSize) { this.fileSize = fileSize; }
        public void setUploadTime(long uploadTime) { this.uploadTime = uploadTime; }
    }
}