import { ProductService } from '../services/product.service.js';
import { ProductView } from '../views/product.view.js';
import { ModalController } from './modal.controller.js';
import { MessageService } from '../services/message.service.js';

export class ProductController {
    constructor() {
        this.productService = new ProductService();
        this.productView = new ProductView();
        this.modalController = new ModalController();
        this.messageService = new MessageService();

        this.state = {
            currentPage: 1,
            pageSize: 10,
            searchQuery: '',
            totalProducts: 0,
            totalPages: 1
        };

        this.bindEvents();
    }

    // 绑定事件
    bindEvents() {
        // 搜索框事件
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            const debouncedSearch = this.debounce(() => this.searchProducts(), 500);
            searchInput.addEventListener('input', debouncedSearch);
        }

        // 分页事件
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn-prev')) {
                this.prevPage();
            } else if (e.target.classList.contains('btn-next')) {
                this.nextPage();
            }
        });

        // 页面大小变更
        const pageSizeSelect = document.getElementById('pageSizeSelect');
        if (pageSizeSelect) {
            pageSizeSelect.addEventListener('change', () => this.changePageSize());
        }
    }

    // 加载产品列表
    async loadProducts() {
        try {
            this.productView.showLoading();

            const result = await this.productService.getProducts(
                this.state.currentPage,
                this.state.pageSize,
                this.state.searchQuery
            );

            this.state.totalProducts = result.totalProducts;
            this.state.totalPages = result.totalPages;

            this.productView.renderProducts(result.products, {
                currentPage: this.state.currentPage,
                totalPages: this.state.totalPages,
                totalProducts: this.state.totalProducts,
                pageSize: this.state.pageSize
            });

        } catch (error) {
            console.error('加载产品失败:', error);
            this.productView.showError(error);
            this.messageService.error(`加载产品失败: ${error.message}`);
        } finally {
            this.productView.hideLoading();
        }
    }

    // 搜索产品
    async searchProducts() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            this.state.searchQuery = searchInput.value.trim();
        }
        this.state.currentPage = 1;
        await this.loadProducts();
    }

    // 分页操作
    prevPage() {
        if (this.state.currentPage > 1) {
            this.state.currentPage--;
            this.loadProducts();
        }
    }

    nextPage() {
        if (this.state.currentPage < this.state.totalPages) {
            this.state.currentPage++;
            this.loadProducts();
        }
    }

    goToPage(page) {
        this.state.currentPage = page;
        this.loadProducts();
    }

    changePageSize() {
        const pageSizeSelect = document.getElementById('pageSizeSelect');
        if (pageSizeSelect) {
            this.state.pageSize = parseInt(pageSizeSelect.value);
            this.state.currentPage = 1;
            this.loadProducts();
        }
    }

    // 产品操作
    async addProduct() {
        this.modalController.openProductModal('add');
    }

    async editProduct(id) {
        try {
            const product = await this.productService.getProduct(id);
            this.modalController.openProductModal('edit', product);
        } catch (error) {
            console.error('获取产品失败:', error);
            this.messageService.error(`获取产品信息失败: ${error.message}`);
        }
    }

    async saveProduct(productData, id = null) {
        try {
            let result;
            if (id) {
                result = await this.productService.updateProduct(id, productData);
                this.messageService.success('产品更新成功！');
            } else {
                result = await this.productService.createProduct(productData);
                this.messageService.success('产品添加成功！');
            }

            this.modalController.closeProductModal();
            await this.loadProducts();

            return result;
        } catch (error) {
            console.error('保存产品失败:', error);
            this.messageService.error(`保存失败: ${error.message}`);
            throw error;
        }
    }

    async deleteProduct(id) {
        if (!confirm('确定要删除这个产品吗？此操作不可撤销！')) {
            return;
        }

        try {
            await this.productService.deleteProduct(id);
            this.messageService.success('产品删除成功！');
            await this.loadProducts();
        } catch (error) {
            console.error('删除产品失败:', error);
            this.messageService.error(`删除失败: ${error.message}`);
        }
    }

    // 工具函数
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}