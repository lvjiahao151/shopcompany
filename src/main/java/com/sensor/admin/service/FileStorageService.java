package com.sensor.admin.service;

import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {
    String storeFile(MultipartFile file);
    String getFileUrl(String filename);
    void deleteFile(String filename);
}
