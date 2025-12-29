package com.sensor.admin.service.impl;
import com.sensor.admin.entity.Product;
import com.sensor.admin.repository.ProductRepository;
import com.sensor.admin.service.ProductService;
import jakarta.annotation.Resource;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
@Service
@RequiredArgsConstructor
public class ProductServiceImpl  implements ProductService {
    
    @Resource
    private  ProductRepository ProductRepository;

    @Override
    public List<Product> getAllProducts() {
        return ProductRepository.findAll();
    }

    @Override
    public Product getProductById(Long id) {
        return ProductRepository.findById(id).orElse(null);
    }

    @Override
    @Transactional
    public Product saveProduct(Product product) {
        if (product.getId() != null) {
            Product existing = getProductById(product.getId());
            if (existing != null) {
                // 保留创建时间
                product.setCreatedAt(existing.getCreatedAt());
            }
        }
        return ProductRepository.save(product);
    }

    @Override
    @Transactional
    public void deleteProduct(Long id) {
        ProductRepository.deleteById(id);
    }
}


