import { ApiService } from './api.js';
import { API_CONFIG } from '../config.js';
import { Product } from '../models/product.model.js';

export class ProductService {
    // 获取产品列表
    static async getProducts(page = 1, size = API_CONFIG.DEFAULT_PAGE_SIZE, search = '') {
        let endpoint = `${API_CONFIG.ENDPOINTS.PRODUCTS}?page=${page}&size=${size}`;
        if (search) {
            endpoint += `&search=${encodeURIComponent(search)}`;
        }

        const data = await ApiService.request(endpoint);

        if (Array.isArray(data)) {
            return {
                products: data.map(item => Product.fromApiData(item)),
                totalProducts: data.length,
                totalPages: Math.ceil(data.length / size)
            };
        } else {
            return {
                products: (data.content || []).map(item => Product.fromApiData(item)),
                totalProducts: data.totalElements || 0,
                totalPages: data.totalPages || Math.ceil((data.totalElements || 0) / size)
            };
        }
    }

    // 获取单个产品
    static async getProduct(id) {
        const data = await ApiService.request(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`);
        return Product.fromApiData(data);
    }

    // 创建产品
    static async createProduct(productData) {
        const product = new Product(productData);
        const validation = product.validate();

        if (!validation.isValid) {
            throw new Error(validation.errors.join(', '));
        }

        const data = await ApiService.request(API_CONFIG.ENDPOINTS.PRODUCTS, {
            method: 'POST',
            body: JSON.stringify(product.toApiData())
        });

        return Product.fromApiData(data);
    }

    // 更新产品
    static async updateProduct(id, productData) {
        const product = new Product({ ...productData, id });
        const validation = product.validate();

        if (!validation.isValid) {
            throw new Error(validation.errors.join(', '));
        }

        const data = await ApiService.request(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(product.toApiData())
        });

        return Product.fromApiData(data);
    }

    // 删除产品
    static async deleteProduct(id) {
        return await ApiService.request(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`, {
            method: 'DELETE'
        });
    }

    // 搜索产品
    static async searchProducts(query, page = 1, size = API_CONFIG.DEFAULT_PAGE_SIZE) {
        return this.getProducts(page, size, query);
    }
}