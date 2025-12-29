package com.sensor.admin.service.impl;

import com.sensor.admin.config.FileStorageProperties;
import com.sensor.admin.service.FileStorageService;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
@Slf4j
@Service
@RequiredArgsConstructor
public class FileStorageServiceImpl implements FileStorageService  {

    @Value("${app.upload.dir}")
    private String uploadDir;

    @Value("${app.upload.base-url}")
    private String baseUrl;

    private Path fileStorageLocation;

    @PostConstruct
    public void init() {
        try {
            this.fileStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(this.fileStorageLocation);
            log.info("文件上传目录已创建: {}", this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("无法创建文件上传目录", ex);
        }
    }

    @Override
    public String storeFile(MultipartFile file) {
        try {
            // 获取原始文件名
            String originalFileName = StringUtils.cleanPath(file.getOriginalFilename());

            // 生成唯一文件名
            String fileName = UUID.randomUUID().toString() + "_" + originalFileName;

            // 检查文件名是否包含非法字符
            if (fileName.contains("..")) {
                throw new RuntimeException("文件名包含非法字符: " + fileName);
            }

            // 保存文件
            Path targetLocation = this.fileStorageLocation.resolve(fileName);
            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(inputStream, targetLocation, StandardCopyOption.REPLACE_EXISTING);
            }

            log.info("文件上传成功: {}", fileName);
            return fileName;

        } catch (IOException ex) {
            throw new RuntimeException("文件上传失败: " + ex.getMessage(), ex);
        }
    }

    @Override
    public String getFileUrl(String filename) {
        return baseUrl + filename;
    }

    @Override
    public void deleteFile(String filename) {
        try {
            Path filePath = this.fileStorageLocation.resolve(filename).normalize();
            Files.deleteIfExists(filePath);
            log.info("文件删除成功: {}", filename);
        } catch (IOException ex) {
            log.error("文件删除失败: {}", filename, ex);
        }
    }
}
