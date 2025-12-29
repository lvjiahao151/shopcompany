package com.sensor.admin.service;

import com.sensor.admin.entity.Product;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
public interface ProductService {
    List<Product> getAllProducts();
    Product getProductById(Long id);
    Product saveProduct(Product product);
    void deleteProduct(Long id);
}
