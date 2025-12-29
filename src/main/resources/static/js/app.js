// ====== API配置 ======
const API_CONFIG = {
    BASE_URL: 'http://localhost:8080/api',
    ENDPOINTS: {
        PRODUCTS: '/products',
        UPLOAD: '/upload',
        HEALTH: '/health'
    }
};

// ====== 应用状态 ======
const AppState = {
    products: [],
    currentPage: 1,
    pageSize: 10,
    totalProducts: 0,
    totalPages: 1,
    searchQuery: '',
    isApiHealthy: false,
    currentEditId: null
};

// ====== DOM元素缓存 ======
const DOM = (function() {
    const elements = {
        // 主要容器
        productsList: null,
        loadingState: null,
        messageArea: null,
        pagination: null,
        pageInfo: null,

        // 模态框
        productModal: null,
        systemInfoModal: null,

        // 表单元素
        productForm: null,
        productId: null,
        productTitle: null,
        productIcon: null,
        productDescription: null,
        productImageUrl: null,
        featuresContainer: null,

        // 图片预览
        iconPreview: null,
        urlPreview: null,
        uploadPreview: null,

        // 上传进度
        uploadProgress: null,
        progressFill: null,
        progressText: null,
        fileName: null,
        fileSize: null,

        // 按钮
        saveProductBtn: null,
        saveBtnText: null,
        saveBtnLoading: null,

        // 搜索
        searchInput: null,

        // 系统信息
        systemApiStatus: null,
        systemTime: null,
        productCount: null,
        lastUpdate: null,
        apiStatus: null,

        // 侧边栏和仪表板元素
        dashboardPage: null,
        productsPage: null,
        currentPageTitle: null,
        totalProducts: null,
        activeProducts: null,
        todayProducts: null,
        monthViews: null,
        viewsChange: null,
        lastUpdateTime: null
    };

    // 初始化DOM元素引用
    function init() {
        for (const key in elements) {
            const element = document.getElementById(key);
            if (element) {
                elements[key] = element;
            } else {
                console.warn(`元素 ${key} 未找到`);
            }
        }
        return elements;
    }

    return { elements: elements, init: init };
})();

// ====== 工具函数 ======
class Utils {
    // 显示消息提示
    static showMessage(type, text, duration = 5000) {
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.innerHTML = `
            <div class="message-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' :
            type === 'error' ? 'exclamation-circle' :
                'exclamation-triangle'}"></i>
                <span>${text}</span>
            </div>
        `;

        if (DOM.elements.messageArea) {
            DOM.elements.messageArea.appendChild(message);
        }
        message.style.display = 'block';

        // 自动消失
        setTimeout(() => {
            message.style.opacity = '0';
            message.style.transform = 'translateX(20px)';
            setTimeout(() => message.remove(), 300);
        }, duration);

        // 点击关闭
        message.onclick = () => message.remove();
    }

    static success(text, duration = 5000) {
        this.showMessage('success', text, duration);
    }

    static error(text, duration = 5000) {
        this.showMessage('error', text, duration);
    }

    static warning(text, duration = 5000) {
        this.showMessage('warning', text, duration);
    }

    // 格式化文件大小
    static formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // 格式化日期
    static formatDate(dateString) {
        try {
            const date = new Date(dateString);
            if (isNaN(date.getTime())) return '未知';
            return date.toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return '未知';
        }
    }

    // 防抖函数
    static debounce(func, wait) {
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

    // 验证URL
    static isValidUrl(url) {
        try {
            new URL(url);
            return true;
        } catch (_) {
            return false;
        }
    }

    // 安全设置文本内容
    static safeSetText(elementId, text) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = text;
        }
    }
}

// ====== API服务 ======
class ApiService {
    static async request(endpoint, options = {}) {
        const url = `${API_CONFIG.BASE_URL}${endpoint}`;
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            credentials: 'include'
        };

        const requestOptions = { ...defaultOptions, ...options };

        try {
            console.log(`API请求: ${url}`, options);
            const response = await fetch(url, requestOptions);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }

            if (response.status === 204) {
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error(`API请求失败 ${endpoint}:`, error);
            throw error;
        }
    }

    // 检查API健康状态
    static async checkHealth() {
        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.HEALTH}`);
            return response.ok;
        } catch (error) {
            return false;
        }
    }

    // 获取所有产品
    static async getProducts(page = 1, size = 10, search = '') {
        let endpoint = `${API_CONFIG.ENDPOINTS.PRODUCTS}?page=${page}&size=${size}`;
        if (search) {
            endpoint += `&search=${encodeURIComponent(search)}`;
        }
        return await this.request(endpoint);
    }

    // 获取单个产品
    static async getProduct(id) {
        console.log(`获取产品 ${id} 的详情...`);
        try {
            const product = await this.request(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`);
            console.log(`产品 ${id} 详情:`, {
                title: product.title,
                imageType: product.imageType,
                imageUrl: product.imageUrl,
                icon: product.icon
            });
            return product;
        } catch (error) {
            console.error(`获取产品 ${id} 失败:`, error);
            throw error;
        }
    }

    // 创建产品
    static async createProduct(productData) {
        return await this.request(API_CONFIG.ENDPOINTS.PRODUCTS, {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    }

    // 更新产品
    static async updateProduct(id, productData) {
        return await this.request(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
    }

    // 删除产品
    static async deleteProduct(id) {
        return await this.request(`${API_CONFIG.ENDPOINTS.PRODUCTS}/${id}`, {
            method: 'DELETE'
        });
    }

    // 上传文件
    static async uploadFile(file, onProgress) {
        return new Promise((resolve, reject) => {
            const formData = new FormData();
            formData.append('file', file);

            const xhr = new XMLHttpRequest();

            xhr.upload.addEventListener('progress', (e) => {
                if (e.lengthComputable && onProgress) {
                    const percentComplete = Math.round((e.loaded / e.total) * 100);
                    onProgress(percentComplete);
                }
            });

            xhr.addEventListener('load', () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        if (response.success) {
                            resolve(response.data);
                        } else {
                            reject(new Error(response.message || '上传失败'));
                        }
                    } catch (e) {
                        reject(new Error('解析响应失败'));
                    }
                } else {
                    reject(new Error(`上传失败: ${xhr.status} ${xhr.statusText}`));
                }
            });

            xhr.addEventListener('error', () => {
                reject(new Error('网络错误，请检查连接'));
            });

            xhr.addEventListener('abort', () => {
                reject(new Error('上传已取消'));
            });

            xhr.open('POST', `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.UPLOAD}`);
            xhr.send(formData);
        });
    }
}

// ====== 产品管理 ======
class ProductManager {
    // 加载产品列表
    static async loadProducts() {
        try {
            if (DOM.elements.loadingState) {
                DOM.elements.loadingState.style.display = 'block';
            }

            if (DOM.elements.productsList) {
                DOM.elements.productsList.innerHTML = '';
                if (DOM.elements.loadingState) {
                    DOM.elements.productsList.appendChild(DOM.elements.loadingState);
                }
            }

            console.log('正在加载产品数据...', {
                page: AppState.currentPage,
                size: AppState.pageSize,
                search: AppState.searchQuery
            });

            const data = await ApiService.getProducts(
                AppState.currentPage,
                AppState.pageSize,
                AppState.searchQuery
            );

            console.log('API返回的产品数据:', data);

            // 处理数据格式
            if (Array.isArray(data)) {
                AppState.products = data;
                AppState.totalProducts = data.length;
                AppState.totalPages = Math.ceil(data.length / AppState.pageSize);
            } else {
                AppState.products = data.content || [];
                AppState.totalProducts = data.totalElements || data.length || 0;
                AppState.totalPages = data.totalPages ||
                    Math.ceil((data.totalElements || data.length) / AppState.pageSize);
            }

            this.renderProducts();
            this.updatePagination();
            this.updateDashboardStats();

        } catch (error) {
            console.error('加载产品失败:', error);
            if (DOM.elements.productsList) {
                DOM.elements.productsList.innerHTML = `
                    <tr>
                        <td colspan="8">
                            <div class="empty-state">
                                <i class="fas fa-exclamation-triangle"></i>
                                <h3>加载失败</h3>
                                <p>无法加载产品列表: ${error.message}</p>
                                <button class="btn btn-warning mt-20" onclick="ProductManager.loadProducts()">
                                    <i class="fas fa-redo"></i> 重新加载
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            }
        } finally {
            if (DOM.elements.loadingState) {
                DOM.elements.loadingState.style.display = 'none';
            }
        }
    }

    // 调试图片URL
    static debugImageUrl(product, context = 'product-list') {
        console.log(`图片URL调试 (${context}):`, {
            title: product.title,
            imageType: product.imageType,
            imageUrl: product.imageUrl,
            icon: product.icon,
            isCompleteUrl: product.imageUrl && (
                product.imageUrl.startsWith('http://') ||
                product.imageUrl.startsWith('https://')
            ),
            apiBaseUrl: API_CONFIG.BASE_URL
        });
    }

    // 构建图片URL
    static buildImageUrl(imageUrl, imageType) {
        if (!imageUrl) return null;

        // 如果是完整URL，直接返回
        if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
            return imageUrl;
        }

        // 处理相对路径
        if (imageType === 'upload' || imageType === 'url') {
            if (imageUrl.startsWith('/uploads/')) {
                return `${API_CONFIG.BASE_URL.replace('/api', '')}${imageUrl}`;
            } else if (imageUrl.startsWith('uploads/')) {
                return `${API_CONFIG.BASE_URL.replace('/api', '')}/${imageUrl}`;
            } else if (imageUrl.startsWith('/')) {
                return `${API_CONFIG.BASE_URL.replace('/api', '')}${imageUrl}`;
            } else {
                return `${API_CONFIG.BASE_URL.replace('/api', '')}/uploads/${imageUrl}`;
            }
        }

        return imageUrl;
    }

    // 渲染产品列表
    static renderProducts() {
        if (!DOM.elements.productsList) return;

        if (AppState.products.length === 0) {
            const message = AppState.searchQuery ?
                '没有找到匹配的产品' : '暂无产品数据';
            DOM.elements.productsList.innerHTML = `
                <tr>
                    <td colspan="8">
                        <div class="empty-state">
                            <i class="fas fa-box-open"></i>
                            <h3>${message}</h3>
                            <p>${AppState.searchQuery ? '请尝试其他搜索关键词' : '点击"添加新产品"按钮开始管理产品'}</p>
                        </div>
                    </td>
                </tr>
            `;

            if (DOM.elements.pagination) {
                DOM.elements.pagination.style.display = 'none';
            }
            return;
        }

        DOM.elements.productsList.innerHTML = '';

        AppState.products.forEach(product => {
            const row = this.createProductRow(product);
            DOM.elements.productsList.appendChild(row);
        });

        if (DOM.elements.pagination) {
            DOM.elements.pagination.style.display = AppState.totalPages > 1 ? 'flex' : 'none';
        }
    }

    // 创建产品表格行
    static createProductRow(product) {
        const row = document.createElement('tr');
        row.className = 'product-row';
        row.dataset.id = product.id;

        // 调试图片URL
        this.debugImageUrl(product, 'create-product-row');

        // 处理图片
        let imageContent = '';
        if (product.imageType === 'url' || product.imageType === 'upload') {
            const imageUrl = this.buildImageUrl(product.imageUrl, product.imageType);
            if (imageUrl) {
                imageContent = `
                    <img src="${imageUrl}" alt="${product.title}" 
                         style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;"
                         onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\"><rect width=\"40\" height=\"40\" fill=\"%23f0f0f0\"/><text x=\"20\" y=\"22\" font-family=\"Arial\" font-size=\"12\" text-anchor=\"middle\" fill=\"%23999\">图片</text></svg>'">
                `;
            } else {
                imageContent = `<i class="fas ${product.icon || 'fa-image'}" style="font-size: 20px;"></i>`;
            }
        } else {
            imageContent = `<i class="fas ${product.icon || 'fa-image'}" style="font-size: 20px;"></i>`;
        }

        // 创建时间
        const createdAt = Utils.formatDate(product.createdAt || product.updatedAt || new Date().toISOString());

        row.innerHTML = `
            <td>${product.id || 'N/A'}</td>
            <td>
                <div class="product-icon-cell">
                    ${imageContent}
                </div>
            </td>
            <td>
                <strong>${product.title || '未命名产品'}</strong>
                <small style="display: block; color: #666; margin-top: 2px;">${(product.description || '').substring(0, 30)}...</small>
            </td>
            <td>${(product.description || '').substring(0, 50)}${product.description && product.description.length > 50 ? '...' : ''}</td>
            <td>${(product.features || []).length}</td>
            <td>${createdAt}</td>
            <td>
                <span class="status-badge active">活跃</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-sm" onclick="editProduct(${product.id})">
                        <i class="fas fa-edit"></i> 编辑
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteProduct(${product.id})">
                        <i class="fas fa-trash"></i> 删除
                    </button>
                </div>
            </td>
        `;

        return row;
    }

    // 更新分页信息
    static updatePagination() {
        try {
            console.log('更新分页信息:', {
                currentPage: AppState.currentPage,
                totalPages: AppState.totalPages,
                totalProducts: AppState.totalProducts
            });

            // 检查分页元素
            const pagination = DOM.elements.pagination;
            if (!pagination) {
                console.warn('分页元素未找到');
                return;
            }

            if (AppState.totalProducts === 0) {
                pagination.style.display = 'none';
                return;
            }

            pagination.style.display = 'flex';

            // 更新页码信息
            const startIndex = (AppState.currentPage - 1) * AppState.pageSize + 1;
            const endIndex = Math.min(AppState.currentPage * AppState.pageSize, AppState.totalProducts);

            // 更新元素内容
            Utils.safeSetText('pageInfo', `第 ${AppState.currentPage} 页，共 ${AppState.totalPages} 页`);
            Utils.safeSetText('startItem', startIndex);
            Utils.safeSetText('endItem', endIndex);
            Utils.safeSetText('totalItems', AppState.totalProducts);

            // 更新页码按钮
            this.updatePageNumbers();

            // 更新翻页按钮状态
            const prevButton = document.querySelector('.btn-prev');
            const nextButton = document.querySelector('.btn-next');

            if (prevButton) {
                prevButton.disabled = AppState.currentPage === 1;
                prevButton.classList.toggle('disabled', AppState.currentPage === 1);
            }

            if (nextButton) {
                nextButton.disabled = AppState.currentPage === AppState.totalPages;
                nextButton.classList.toggle('disabled', AppState.currentPage === AppState.totalPages);
            }

        } catch (error) {
            console.error('更新分页时出错:', error);
        }
    }

    // 更新页码按钮
    static updatePageNumbers() {
        const pageNumbersElement = document.getElementById('pageNumbers');
        if (!pageNumbersElement) return;

        pageNumbersElement.innerHTML = '';

        // 显示页码范围（最多显示5个页码）
        let startPage = Math.max(1, AppState.currentPage - 2);
        let endPage = Math.min(AppState.totalPages, startPage + 4);

        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageButton = document.createElement('button');
            pageButton.className = `page-number ${i === AppState.currentPage ? 'active' : ''}`;
            pageButton.textContent = i;
            pageButton.onclick = () => ProductManager.goToPage(i);
            pageNumbersElement.appendChild(pageButton);
        }
    }

    // 跳转到指定页
    static goToPage(page) {
        AppState.currentPage = page;
        this.loadProducts();
    }

    // 更新仪表板统计
    static updateDashboardStats() {
        try {
            Utils.safeSetText('totalProducts', AppState.totalProducts);
            Utils.safeSetText('activeProducts', AppState.totalProducts);
            Utils.safeSetText('productCount', AppState.totalProducts);
            Utils.safeSetText('todayProducts', '0');

            // 更新最后更新时间
            const now = new Date();
            const currentTime = now.toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });

            Utils.safeSetText('lastUpdate', currentTime);
            Utils.safeSetText('lastUpdateTime', currentTime);

        } catch (error) {
            console.error('更新仪表板统计时出错:', error);
        }
    }

    // 搜索产品
    static async searchProducts() {
        if (DOM.elements.searchInput) {
            AppState.searchQuery = DOM.elements.searchInput.value.trim();
        }
        AppState.currentPage = 1;
        await this.loadProducts();
    }

    // 上一页
    static prevPage() {
        if (AppState.currentPage > 1) {
            AppState.currentPage--;
            this.loadProducts();
        }
    }

    // 下一页
    static nextPage() {
        if (AppState.currentPage < AppState.totalPages) {
            AppState.currentPage++;
            this.loadProducts();
        }
    }

    // 更改页面大小
    static changePageSize() {
        const pageSizeSelect = document.getElementById('pageSizeSelect');
        if (pageSizeSelect) {
            AppState.pageSize = parseInt(pageSizeSelect.value);
            AppState.currentPage = 1;
            this.loadProducts();
        }
    }
}

// ====== 模态框管理 ======
class ModalManager {
    // 打开添加产品模态框
    static openAddProductModal() {
        AppState.currentEditId = null;
        Utils.safeSetText('modalTitle', '添加新产品');

        // 重置表单
        if (DOM.elements.productForm) {
            DOM.elements.productForm.reset();
        }

        if (DOM.elements.productId) {
            DOM.elements.productId.value = '';
        }

        if (DOM.elements.productIcon) {
            DOM.elements.productIcon.value = 'fa-thermometer-half';
        }

        // 重置特性
        if (DOM.elements.featuresContainer) {
            DOM.elements.featuresContainer.innerHTML = `
                <div class="feature-item">
                    <input type="text" class="form-control feature-input" 
                           placeholder="例如：测量范围：-50°C 到 300°C" maxlength="200">
                    <button type="button" class="btn btn-danger btn-sm" 
                            onclick="removeFeature(this)">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        }

        // 重置图片类型
        const iconRadio = document.querySelector('input[name="imageType"][value="icon"]');
        if (iconRadio) {
            iconRadio.checked = true;
        }
        this.toggleImageType();

        // 重置上传相关
        this.resetUploadProgress();

        // 更新字符计数
        this.updateCharCount();

        // 打开模态框
        if (DOM.elements.productModal) {
            DOM.elements.productModal.classList.add('active');
        }

        if (DOM.elements.productTitle) {
            DOM.elements.productTitle.focus();
        }
    }

    // 打开编辑产品模态框
    static async openEditProductModal(id) {
        try {
            const product = await ApiService.getProduct(id);
            if (!product) {
                Utils.error('产品不存在');
                return;
            }

            AppState.currentEditId = id;
            Utils.safeSetText('modalTitle', '编辑产品');

            // 填充表单数据
            if (DOM.elements.productId) DOM.elements.productId.value = product.id;
            if (DOM.elements.productTitle) DOM.elements.productTitle.value = product.title || '';
            if (DOM.elements.productIcon) DOM.elements.productIcon.value = product.icon || 'fa-thermometer-half';
            if (DOM.elements.productDescription) DOM.elements.productDescription.value = product.description || '';

            // 设置图片类型
            const imageType = product.imageType || 'icon';
            const radio = document.querySelector(`input[name="imageType"][value="${imageType}"]`);
            if (radio) {
                radio.checked = true;
            }

            if (imageType === 'url' && DOM.elements.productImageUrl) {
                DOM.elements.productImageUrl.value = product.imageUrl || '';
            } else if (imageType === 'upload' && product.imageUrl && DOM.elements.uploadPreview) {
                const imageUrl = ProductManager.buildImageUrl(product.imageUrl, 'upload');
                DOM.elements.uploadPreview.innerHTML = `
                    <img src="${imageUrl}" alt="图片预览" 
                         onerror="this.onerror=null; this.parentElement.innerHTML='<i class=\'fas fa-image\'></i>'">
                `;
            }

            this.toggleImageType();
            this.updateIconPreview();
            this.updateUrlPreview();
            this.updateCharCount();

            // 填充特性
            if (DOM.elements.featuresContainer) {
                DOM.elements.featuresContainer.innerHTML = '';
                if (product.features && product.features.length > 0) {
                    product.features.forEach(feature => {
                        this.addFeature(feature);
                    });
                } else {
                    this.addFeature();
                }
            }

            // 打开模态框
            if (DOM.elements.productModal) {
                DOM.elements.productModal.classList.add('active');
            }

        } catch (error) {
            Utils.error('加载产品信息失败: ' + error.message);
        }
    }

    // 关闭产品模态框
    static closeProductModal() {
        if (DOM.elements.productModal) {
            DOM.elements.productModal.classList.remove('active');
        }
        this.resetUploadProgress();
    }

    // 切换图片类型
    static toggleImageType() {
        const imageTypeRadio = document.querySelector('input[name="imageType"]:checked');
        if (!imageTypeRadio) return;

        const imageType = imageTypeRadio.value;

        // 隐藏所有内容
        ['iconTypeContent', 'urlTypeContent', 'uploadTypeContent'].forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.style.display = 'none';
            }
        });

        // 显示选中的内容
        const selectedElement = document.getElementById(`${imageType}TypeContent`);
        if (selectedElement) {
            selectedElement.style.display = 'block';
        }

        // 更新预览
        if (imageType === 'icon') {
            this.updateIconPreview();
        } else if (imageType === 'url') {
            this.updateUrlPreview();
        } else if (DOM.elements.uploadPreview) {
            DOM.elements.uploadPreview.innerHTML = '<i class="fas fa-cloud-upload-alt"></i>';
        }
    }

    // 更新图标预览
    static updateIconPreview() {
        if (!DOM.elements.productIcon || !DOM.elements.iconPreview) return;
        const icon = DOM.elements.productIcon.value;
        DOM.elements.iconPreview.innerHTML = `<i class="fas ${icon}"></i>`;
    }

    // 更新URL预览
    static updateUrlPreview() {
        if (!DOM.elements.productImageUrl || !DOM.elements.urlPreview) return;
        const url = DOM.elements.productImageUrl.value;
        if (url) {
            DOM.elements.urlPreview.innerHTML = `
                <img src="${url}" alt="图片预览" 
                     onerror="this.onerror=null; this.parentElement.innerHTML='<i class=\'fas fa-image\'></i>'">
            `;
        } else {
            DOM.elements.urlPreview.innerHTML = '<i class="fas fa-image"></i>';
        }
    }

    // 预览URL图片
    static previewUrlImage() {
        this.updateUrlPreview();
    }

    // 触发文件上传
    static triggerFileUpload() {
        const fileInput = document.getElementById('productImageUpload');
        if (fileInput) {
            fileInput.click();
        }
    }

    // 处理文件选择
    static handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!this.validateImageFile(file)) {
            event.target.value = '';
            return;
        }

        // 显示文件信息
        if (DOM.elements.fileName) {
            DOM.elements.fileName.textContent = file.name;
        }

        if (DOM.elements.fileSize) {
            DOM.elements.fileSize.textContent = Utils.formatFileSize(file.size);
        }

        if (DOM.elements.uploadProgress) {
            DOM.elements.uploadProgress.style.display = 'block';
        }

        // 显示预览
        const reader = new FileReader();
        reader.onload = (e) => {
            if (DOM.elements.uploadPreview) {
                DOM.elements.uploadPreview.innerHTML = `<img src="${e.target.result}" alt="上传预览">`;
            }
        };
        reader.readAsDataURL(file);
    }

    // 验证图片文件
    static validateImageFile(file) {
        // 验证文件大小（10MB限制）
        if (file.size > 10 * 1024 * 1024) {
            Utils.error('文件大小不能超过10MB');
            return false;
        }

        // 验证文件类型
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type.toLowerCase())) {
            Utils.error('只支持 JPG, PNG, GIF, WEBP 格式的图片');
            return false;
        }

        return true;
    }

    // 重置上传进度
    static resetUploadProgress() {
        if (DOM.elements.uploadProgress) {
            DOM.elements.uploadProgress.style.display = 'none';
        }

        if (DOM.elements.progressFill) {
            DOM.elements.progressFill.style.width = '0%';
        }

        if (DOM.elements.progressText) {
            DOM.elements.progressText.textContent = '0%';
        }

        if (DOM.elements.fileName) {
            DOM.elements.fileName.textContent = '';
        }

        if (DOM.elements.fileSize) {
            DOM.elements.fileSize.textContent = '';
        }

        const fileInput = document.getElementById('productImageUpload');
        if (fileInput) {
            fileInput.value = '';
        }
    }

    // 添加特性输入框
    static addFeature(value = '') {
        if (!DOM.elements.featuresContainer) return;

        const div = document.createElement('div');
        div.className = 'feature-item';
        div.innerHTML = `
            <input type="text" class="form-control feature-input" 
                   value="${value}" placeholder="例如：测量范围：-50°C 到 300°C" 
                   maxlength="200">
            <button type="button" class="btn btn-danger btn-sm" 
                    onclick="removeFeature(this)">
                <i class="fas fa-trash"></i>
            </button>
        `;
        DOM.elements.featuresContainer.appendChild(div);
    }

    // 删除特性输入框
    static removeFeature(button) {
        if (DOM.elements.featuresContainer && DOM.elements.featuresContainer.children.length > 1) {
            button.parentElement.remove();
        }
    }

    // 更新字符计数
    static updateCharCount() {
        if (!DOM.elements.productDescription) return;
        const charCount = DOM.elements.productDescription.value.length;
        Utils.safeSetText('charCount', charCount);
    }

    // 保存产品
    static async saveProduct() {
        // 验证表单
        if (!DOM.elements.productTitle || !DOM.elements.productTitle.value.trim()) {
            Utils.error('请输入产品名称');
            if (DOM.elements.productTitle) DOM.elements.productTitle.focus();
            return;
        }

        if (!DOM.elements.productDescription || !DOM.elements.productDescription.value.trim()) {
            Utils.error('请输入产品描述');
            if (DOM.elements.productDescription) DOM.elements.productDescription.focus();
            return;
        }

        // 禁用保存按钮
        if (DOM.elements.saveProductBtn) {
            DOM.elements.saveProductBtn.disabled = true;
        }

        if (DOM.elements.saveBtnText) {
            DOM.elements.saveBtnText.style.display = 'none';
        }

        if (DOM.elements.saveBtnLoading) {
            DOM.elements.saveBtnLoading.style.display = 'inline-block';
        }

        try {
            // 收集表单数据
            const imageTypeRadio = document.querySelector('input[name="imageType"]:checked');
            const imageType = imageTypeRadio ? imageTypeRadio.value : 'icon';

            const productData = {
                title: DOM.elements.productTitle ? DOM.elements.productTitle.value.trim() : '',
                icon: DOM.elements.productIcon ? DOM.elements.productIcon.value : 'fa-thermometer-half',
                description: DOM.elements.productDescription ? DOM.elements.productDescription.value.trim() : '',
                imageType: imageType,
                features: [],
                updatedAt: new Date().toISOString()
            };

            // 收集特性
            const featureInputs = document.querySelectorAll('.feature-input');
            featureInputs.forEach(input => {
                const value = input.value.trim();
                if (value) {
                    productData.features.push(value);
                }
            });

            // 处理图片数据
            if (imageType === 'url' && DOM.elements.productImageUrl) {
                const url = DOM.elements.productImageUrl.value.trim();
                if (url) {
                    if (!Utils.isValidUrl(url)) {
                        throw new Error('请输入有效的URL地址');
                    }
                    productData.imageUrl = url;
                }
            } else if (imageType === 'upload') {
                const fileInput = document.getElementById('productImageUpload');
                const file = fileInput ? fileInput.files[0] : null;

                if (file) {
                    try {
                        if (DOM.elements.uploadProgress) {
                            DOM.elements.uploadProgress.style.display = 'block';
                        }

                        const result = await ApiService.uploadFile(file, (progress) => {
                            if (DOM.elements.progressFill) {
                                DOM.elements.progressFill.style.width = `${progress}%`;
                            }
                            if (DOM.elements.progressText) {
                                DOM.elements.progressText.textContent = `${progress}%`;
                            }
                        });

                        productData.imageUrl = result.url;

                    } catch (uploadError) {
                        Utils.error('图片上传失败: ' + uploadError.message);
                        return;
                    }
                } else if (AppState.currentEditId) {
                    // 编辑时没有选择新文件，保持原有图片
                    try {
                        const existingProduct = await ApiService.getProduct(AppState.currentEditId);
                        if (existingProduct && existingProduct.imageUrl) {
                            productData.imageUrl = existingProduct.imageUrl;
                        }
                    } catch (error) {
                        console.warn('获取原有图片失败:', error);
                    }
                }
            }

            // 保存产品
            let result;
            if (AppState.currentEditId) {
                result = await ApiService.updateProduct(AppState.currentEditId, productData);
            } else {
                productData.createdAt = new Date().toISOString();
                result = await ApiService.createProduct(productData);
            }

            Utils.success(AppState.currentEditId ? '产品更新成功！' : '产品添加成功！');

            // 关闭模态框并刷新列表
            this.closeProductModal();
            await ProductManager.loadProducts();

        } catch (error) {
            console.error('保存产品失败:', error);
            Utils.error('保存失败: ' + error.message);
        } finally {
            // 恢复按钮状态
            if (DOM.elements.saveProductBtn) {
                DOM.elements.saveProductBtn.disabled = false;
            }

            if (DOM.elements.saveBtnText) {
                DOM.elements.saveBtnText.style.display = 'inline';
            }

            if (DOM.elements.saveBtnLoading) {
                DOM.elements.saveBtnLoading.style.display = 'none';
            }

            if (DOM.elements.uploadProgress) {
                DOM.elements.uploadProgress.style.display = 'none';
            }
        }
    }

    // 删除产品
    static async deleteProduct(id) {
        if (!confirm('确定要删除这个产品吗？此操作不可撤销！')) {
            return;
        }

        try {
            await ApiService.deleteProduct(id);
            Utils.success('产品删除成功！');
            await ProductManager.loadProducts();
        } catch (error) {
            Utils.error('删除失败: ' + error.message);
        }
    }
}

// ====== 系统信息管理 ======
class SystemManager {
    // 检查API健康状态
    static async checkApiHealth() {
        AppState.isApiHealthy = await ApiService.checkHealth();

        const indicator = DOM.elements.apiStatus ? DOM.elements.apiStatus.querySelector('.fa-circle') : null;
        const systemIndicator = DOM.elements.systemApiStatus;

        if (AppState.isApiHealthy) {
            if (indicator) indicator.style.color = '#26a269';
            if (systemIndicator) {
                systemIndicator.textContent = '正常';
                systemIndicator.style.color = '#26a269';
            }
        } else {
            if (indicator) indicator.style.color = '#dc3545';
            if (systemIndicator) {
                systemIndicator.textContent = '异常';
                systemIndicator.style.color = '#dc3545';
            }
        }
    }

    // 更新系统时间
    static updateSystemTime() {
        const now = new Date();
        const timeString = now.toLocaleString('zh-CN');

        if (DOM.elements.systemTime) {
            DOM.elements.systemTime.textContent = timeString;
        }

        // 更新最后更新时间
        if (DOM.elements.lastUpdate) {
            DOM.elements.lastUpdate.textContent = timeString;
        }

        if (DOM.elements.productCount) {
            DOM.elements.productCount.textContent = AppState.totalProducts;
        }
    }

    // 显示系统信息
    static async showSystemInfo() {
        await this.checkApiHealth();
        this.updateSystemTime();
        if (DOM.elements.systemInfoModal) {
            DOM.elements.systemInfoModal.classList.add('active');
        }
    }

    // 关闭系统信息
    static closeSystemInfoModal() {
        if (DOM.elements.systemInfoModal) {
            DOM.elements.systemInfoModal.classList.remove('active');
        }
    }
}

// ====== 应用初始化 ======
class AppInitializer {
    static async init() {
        try {
            console.log('应用初始化开始...');

            // 初始化DOM元素
            DOM.init();

            // 检查API健康状态
            await SystemManager.checkApiHealth();
            setInterval(() => SystemManager.checkApiHealth(), 30000);

            // 加载产品列表
            await ProductManager.loadProducts();

            // 设置搜索框防抖
            if (DOM.elements.searchInput) {
                const debouncedSearch = Utils.debounce(() => ProductManager.searchProducts(), 500);
                DOM.elements.searchInput.addEventListener('input', debouncedSearch);
            }

            // 设置描述文字数统计
            if (DOM.elements.productDescription) {
                DOM.elements.productDescription.addEventListener('input', () => ModalManager.updateCharCount());
            }

            // 设置URL预览
            if (DOM.elements.productImageUrl) {
                DOM.elements.productImageUrl.addEventListener('input', () => ModalManager.updateUrlPreview());
            }

            // 设置图标预览
            if (DOM.elements.productIcon) {
                DOM.elements.productIcon.addEventListener('change', () => ModalManager.updateIconPreview());
            }

            // 设置ESC键关闭模态框
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') {
                    if (DOM.elements.productModal && DOM.elements.productModal.classList.contains('active')) {
                        ModalManager.closeProductModal();
                    }
                    if (DOM.elements.systemInfoModal && DOM.elements.systemInfoModal.classList.contains('active')) {
                        SystemManager.closeSystemInfoModal();
                    }
                }
            });

            // 设置点击模态框外部关闭
            if (DOM.elements.productModal) {
                DOM.elements.productModal.addEventListener('click', (e) => {
                    if (e.target === DOM.elements.productModal) {
                        ModalManager.closeProductModal();
                    }
                });
            }

            if (DOM.elements.systemInfoModal) {
                DOM.elements.systemInfoModal.addEventListener('click', (e) => {
                    if (e.target === DOM.elements.systemInfoModal) {
                        SystemManager.closeSystemInfoModal();
                    }
                });
            }

            // 设置拖放文件上传
            const uploadArea = document.querySelector('.file-upload-area');
            if (uploadArea) {
                uploadArea.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    uploadArea.style.borderColor = 'var(--primary-color)';
                    uploadArea.style.backgroundColor = 'rgba(26, 95, 180, 0.1)';
                });

                uploadArea.addEventListener('dragleave', (e) => {
                    e.preventDefault();
                    uploadArea.style.borderColor = 'var(--border-color)';
                    uploadArea.style.backgroundColor = 'var(--light-color)';
                });

                uploadArea.addEventListener('drop', (e) => {
                    e.preventDefault();
                    uploadArea.style.borderColor = 'var(--border-color)';
                    uploadArea.style.backgroundColor = 'var(--light-color)';

                    const files = e.dataTransfer.files;
                    if (files.length > 0) {
                        const fileInput = document.getElementById('productImageUpload');
                        if (fileInput) {
                            fileInput.files = files;
                            ModalManager.handleFileSelect({ target: fileInput });
                        }
                    }
                });
            }

            // 初始化仪表板
            this.initDashboard();

            console.log('应用初始化完成');

        } catch (error) {
            console.error('应用初始化失败:', error);
            Utils.error('应用初始化失败: ' + error.message);
        }
    }

    static initDashboard() {
        // 默认显示仪表板
        const dashboardPage = document.getElementById('dashboardPage');
        const productsPage = document.getElementById('productsPage');
        const currentPageTitle = document.getElementById('currentPageTitle');

        if (dashboardPage && productsPage && currentPageTitle) {
            dashboardPage.style.display = 'block';
            productsPage.style.display = 'none';
            currentPageTitle.textContent = '仪表板';
            this.updateActiveMenu('dashboard');
            this.refreshDashboard();
        }

        // 检查API状态
        this.checkApiStatus();

        // 更新系统时间
        setInterval(() => this.updateSystemTime(), 1000);
    }

    static checkApiStatus() {
        const statusElement = document.getElementById('apiStatusItem');
        const statusIcon = statusElement ? statusElement.querySelector('.api-status-icon') : null;

        if (statusElement && statusIcon) {
            setTimeout(() => {
                statusIcon.style.color = AppState.isApiHealthy ? '#2ecc71' : '#e74c3c';
                statusElement.querySelector('span').textContent = AppState.isApiHealthy ? 'API正常' : 'API异常';
            }, 1000);
        }
    }

    static updateSystemTime() {
        const now = new Date();
        const timeString = now.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });

        Utils.safeSetText('systemTime', timeString);
    }

    static refreshDashboard() {
        // 更新仪表板数据
        Utils.safeSetText('totalProducts', AppState.totalProducts);
        Utils.safeSetText('activeProducts', AppState.totalProducts);
        Utils.safeSetText('todayProducts', '0');
        Utils.safeSetText('monthViews', '1245');
        Utils.safeSetText('viewsChange', '+12.5%');
        Utils.safeSetText('lastUpdateTime', new Date().toLocaleString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
        }));
    }

    static updateActiveMenu(page) {
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });

        if (page === 'dashboard') {
            const dashboardLink = document.querySelector('.menu-item[onclick="showDashboard()"]');
            if (dashboardLink) dashboardLink.classList.add('active');
        } else if (page === 'products') {
            const productsLink = document.querySelector('.menu-item[onclick="showProductManagement()"]');
            if (productsLink) productsLink.classList.add('active');
        }
    }
}
// ================ 解决方案模块 ================

// 解决方案数据
let solutions = [];
let currentSolution = null;
let currentImageData = null;

// 修改菜单项的点击事件
function updateprodectData() {
    showSolutionsPage();
}

// 显示解决方案页面
function showSolutionsPage() {
    document.getElementById('dashboardPage').style.display = 'none';
    document.getElementById('productsPage').style.display = 'none';
    document.getElementById('solutionsPage').style.display = 'block';
    document.getElementById('currentPageTitle').textContent = '解决方案管理';

    // 更新菜单激活状态
    updateMenuActiveState('solutions');

    // 加载解决方案数据
    loadSolutions();
}

// 更新菜单激活状态
function updateMenuActiveState(page) {
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));

    const menuProduct = document.querySelector('.menu-product');
    menuProduct.classList.remove('active');

    if (page === 'dashboard') {
        document.querySelector('.menu-item[onclick="showDashboard()"]').classList.add('active');
    } else if (page === 'products') {
        document.querySelector('.menu-item[onclick="showProductManagement()"]').classList.add('active');
    } else if (page === 'solutions') {
        menuProduct.classList.add('active');
    }
}

// 加载解决方案数据
async function loadSolutions() {
    try {
        showLoading('solutionsList');

        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 800));

        // 模拟数据
        const mockSolutions = [
            {
                id: 1,
                title: "工业温度监控解决方案",
                productId: 1,
                productName: "温度传感器",
                order: 1,
                summary: "为工业环境提供高精度温度监控方案",
                coverImage: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=450&fit=crop",
                content: "<h2>工业温度监控解决方案</h2><p>本方案针对工业环境温度监控需求，提供全方位的温度监测与管理服务。</p><p><strong>方案特点：</strong></p><ul><li>高精度温度测量，精度可达±0.1°C</li><li>支持多点同时监测</li><li>实时数据报警系统</li><li>远程监控与管理</li></ul><p><img src='https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=450&fit=crop' alt='温度监控系统'></p>",
                status: 1,
                createdAt: "2024-03-15",
                updatedAt: "2024-03-20"
            },
            {
                id: 2,
                title: "智能楼宇环境监测方案",
                productId: 3,
                productName: "温湿度传感器",
                order: 2,
                summary: "实现楼宇环境的智能化监测与管理",
                coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=450&fit=crop",
                content: "<h2>智能楼宇环境监测方案</h2><p>为现代楼宇提供全面的环境监测解决方案，确保室内环境舒适与节能。</p><p><strong>核心功能：</strong></p><ol><li>温湿度实时监测</li><li>空气质量检测</li><li>能耗分析与优化</li><li>智能报警系统</li></ol>",
                status: 1,
                createdAt: "2024-03-10",
                updatedAt: "2024-03-18"
            }
        ];

        solutions = mockSolutions;
        renderSolutionsTable();
    } catch (error) {
        showMessage('加载解决方案失败: ' + error.message, 'error');
    }
}

// 渲染解决方案表格
function renderSolutionsTable() {
    const solutionsList = document.getElementById('solutionsList');

    if (solutions.length === 0) {
        solutionsList.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    <div class="empty-state">
                        <i class="fas fa-file-alt"></i>
                        <p>暂无解决方案数据</p>
                        <button class="btn btn-success" onclick="openAddSolutionModal()">
                            <i class="fas fa-plus"></i> 添加解决方案
                        </button>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    solutions.forEach(solution => {
        html += `
            <tr>
                <td>${solution.id}</td>
                <td>
                    <div class="solution-title">${solution.title}</div>
                    <div class="text-muted small">${solution.summary || '暂无描述'}</div>
                </td>
                <td>${solution.productName || '未关联'}</td>
                <td>${solution.order}</td>
                <td>${solution.createdAt}</td>
                <td>
                    <span class="status-badge ${solution.status ? 'status-active' : 'status-inactive'}">
                        ${solution.status ? '启用' : '禁用'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="editSolution(${solution.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="previewSolution(${solution.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteSolution(${solution.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    solutionsList.innerHTML = html;
}

// 显示加载状态
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    element.innerHTML = `
        <tr>
            <td colspan="7">
                <div class="loading-row">
                    <i class="fas fa-spinner fa-spin"></i>
                    <span>加载中...</span>
                </div>
            </td>
        </tr>
    `;
}

// 打开添加解决方案模态框
function openAddSolutionModal() {
    currentSolution = null;
    document.getElementById('solutionModalTitle').textContent = '添加解决方案';
    document.getElementById('solutionId').value = '';
    document.getElementById('solutionTitle').value = '';
    document.getElementById('solutionOrder').value = '0';
    document.getElementById('solutionStatus').value = '1';
    document.getElementById('solutionSummary').value = '';
    document.getElementById('solutionProduct').value = '';

    // 清空编辑器内容
    const editor = document.getElementById('solutionContent');
    editor.innerHTML = '<p>请输入解决方案详细内容...</p>';

    // 重置封面图片
    const coverPreview = document.getElementById('solutionCoverPreview');
    coverPreview.innerHTML = '<i class="fas fa-image"></i>';
    document.querySelector('#solutionCoverPreview').parentNode.querySelector('button').style.display = 'none';

    // 加载产品选项
    loadProductOptions();

    // 打开模态框
    document.getElementById('solutionModal').style.display = 'block';
}

// 加载产品选项
function loadProductOptions() {
    const productSelect = document.getElementById('solutionProduct');

    // 模拟产品数据（这里应该从产品管理中获取）
    const products = [
        { id: 1, name: '温度传感器' },
        { id: 2, name: '压力传感器' },
        { id: 3, name: '温湿度传感器' },
        { id: 4, name: '位移传感器' }
    ];

    let options = '<option value="">选择关联产品</option>';
    products.forEach(product => {
        options += `<option value="${product.id}">${product.name}</option>`;
    });

    productSelect.innerHTML = options;
}

// 编辑解决方案
function editSolution(id) {
    const solution = solutions.find(s => s.id === id);
    if (!solution) return;

    currentSolution = solution;
    document.getElementById('solutionModalTitle').textContent = '编辑解决方案';
    document.getElementById('solutionId').value = solution.id;
    document.getElementById('solutionTitle').value = solution.title;
    document.getElementById('solutionOrder').value = solution.order;
    document.getElementById('solutionStatus').value = solution.status;
    document.getElementById('solutionSummary').value = solution.summary || '';
    document.getElementById('solutionProduct').value = solution.productId || '';

    // 设置编辑器内容
    const editor = document.getElementById('solutionContent');
    editor.innerHTML = solution.content || '<p>请输入解决方案详细内容...</p>';

    // 设置封面图片预览
    const coverPreview = document.getElementById('solutionCoverPreview');
    const removeBtn = coverPreview.parentNode.querySelector('button');
    if (solution.coverImage) {
        coverPreview.innerHTML = `<img src="${solution.coverImage}" alt="封面图片">`;
        removeBtn.style.display = 'block';
    } else {
        coverPreview.innerHTML = '<i class="fas fa-image"></i>';
        removeBtn.style.display = 'none';
    }

    // 加载产品选项
    loadProductOptions();

    // 更新字符计数
    updateCharCount();

    // 打开模态框
    document.getElementById('solutionModal').style.display = 'block';
}

// 保存解决方案
async function saveSolution() {
    const form = document.getElementById('solutionForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const id = document.getElementById('solutionId').value;
    const title = document.getElementById('solutionTitle').value;
    const order = parseInt(document.getElementById('solutionOrder').value) || 0;
    const status = parseInt(document.getElementById('solutionStatus').value);
    const summary = document.getElementById('solutionSummary').value;
    const productId = document.getElementById('solutionProduct').value;
    const content = document.getElementById('solutionContent').innerHTML;

    // 获取封面图片
    const coverPreview = document.getElementById('solutionCoverPreview');
    const coverImg = coverPreview.querySelector('img');
    const coverImage = coverImg ? coverImg.src : '';

    // 显示保存中状态
    const saveBtn = document.getElementById('saveSolutionBtn');
    const saveBtnText = document.getElementById('saveSolutionBtnText');
    const saveBtnLoading = document.getElementById('saveSolutionBtnLoading');

    saveBtn.disabled = true;
    saveBtnText.style.display = 'none';
    saveBtnLoading.style.display = 'inline-block';

    try {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (id) {
            // 更新现有解决方案
            const index = solutions.findIndex(s => s.id === parseInt(id));
            if (index !== -1) {
                solutions[index] = {
                    ...solutions[index],
                    title,
                    order,
                    status,
                    summary,
                    productId: productId ? parseInt(productId) : null,
                    coverImage,
                    content,
                    updatedAt: new Date().toISOString().split('T')[0]
                };
            }
        } else {
            // 添加新解决方案
            const newSolution = {
                id: solutions.length > 0 ? Math.max(...solutions.map(s => s.id)) + 1 : 1,
                title,
                order,
                status,
                summary,
                productId: productId ? parseInt(productId) : null,
                productName: document.querySelector(`#solutionProduct option[value="${productId}"]`)?.textContent || '',
                coverImage,
                content,
                createdAt: new Date().toISOString().split('T')[0],
                updatedAt: new Date().toISOString().split('T')[0]
            };
            solutions.push(newSolution);
        }

        showMessage(`解决方案已成功${id ? '更新' : '保存'}`, 'success');
        renderSolutionsTable();
        closeSolutionModal();
    } catch (error) {
        showMessage('保存失败: ' + error.message, 'error');
    } finally {
        saveBtn.disabled = false;
        saveBtnText.style.display = 'inline-block';
        saveBtnLoading.style.display = 'none';
    }
}

// 关闭解决方案模态框
function closeSolutionModal() {
    document.getElementById('solutionModal').style.display = 'none';
}

// ================ 富文本编辑器功能 ================

function formatText(command) {
    document.execCommand(command, false, null);
    updateCharCount();
}

function insertHeading() {
    const selection = document.getSelection();
    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const heading = document.createElement('h2');
        heading.textContent = selection.toString() || '标题';
        range.deleteContents();
        range.insertNode(heading);
    }
    updateCharCount();
}

function insertList(type) {
    document.execCommand(type === 'ordered' ? 'insertOrderedList' : 'insertUnorderedList', false, null);
    updateCharCount();
}

function insertLink() {
    document.getElementById('linkUrl').value = '';
    document.getElementById('linkText').value = '';
    document.getElementById('linkTarget').checked = false;
    document.getElementById('linkInsertModal').style.display = 'block';
}

function insertImage() {
    document.getElementById('imageUploadModal').style.display = 'block';
    currentImageData = null;
}

function clearFormatting() {
    document.execCommand('removeFormat', false, null);
    document.execCommand('unlink', false, null);
    updateCharCount();
}

function updateCharCount() {
    const editor = document.getElementById('solutionContent');
    const text = editor.textContent || editor.innerText;
    document.getElementById('contentCharCount').textContent = text.length;
}

// ================ 图片上传功能 ================

// 触发封面图片上传
function triggerSolutionCoverUpload() {
    document.getElementById('solutionCoverUpload').click();
}

// 处理封面图片选择
function handleCoverImageSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.match('image.*')) {
        showMessage('请选择图片文件', 'error');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        showMessage('图片大小不能超过10MB', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const coverPreview = document.getElementById('solutionCoverPreview');
        coverPreview.innerHTML = `<img src="${e.target.result}" alt="封面图片">`;

        // 显示移除按钮
        document.querySelector('#solutionCoverPreview').parentNode.querySelector('button').style.display = 'block';
    };
    reader.readAsDataURL(file);
}

// 移除封面图片
function removeCoverImage() {
    const coverPreview = document.getElementById('solutionCoverPreview');
    coverPreview.innerHTML = '<i class="fas fa-image"></i>';

    // 隐藏移除按钮
    event.target.style.display = 'none';

    // 重置文件输入
    document.getElementById('solutionCoverUpload').value = '';
}

// 触发内容图片上传
function triggerContentImageUpload() {
    document.getElementById('contentImageUpload').click();
}

// 处理内容图片选择
function handleContentImageSelect(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.match('image.*')) {
        showMessage('请选择图片文件', 'error');
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        showMessage('图片大小不能超过5MB', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        currentImageData = {
            url: e.target.result,
            name: file.name,
            size: file.size
        };

        // 显示预览
        const previewContainer = document.getElementById('contentImagePreviewContainer');
        const preview = document.getElementById('contentImagePreview');

        preview.innerHTML = `<img src="${e.target.result}" alt="预览图片">`;
        previewContainer.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

// 插入图片到编辑器
function insertImageToEditor() {
    if (!currentImageData) {
        showMessage('请先选择图片', 'error');
        return;
    }

    const altText = document.getElementById('imageAltText').value || '解决方案图片';
    const imgHtml = `<img src="${currentImageData.url}" alt="${altText}" style="max-width: 100%; height: auto; margin: 10px 0;">`;

    const editor = document.getElementById('solutionContent');
    const selection = window.getSelection();

    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const imgNode = document.createElement('div');
        imgNode.innerHTML = imgHtml;
        range.deleteContents();
        range.insertNode(imgNode);
    } else {
        editor.innerHTML += imgHtml;
    }

    updateCharCount();
    closeImageUploadModal();
}

// 插入链接到编辑器
function insertLinkToEditor() {
    const url = document.getElementById('linkUrl').value;
    const text = document.getElementById('linkText').value || url;
    const target = document.getElementById('linkTarget').checked ? '_blank' : '';

    if (!url) {
        showMessage('请输入链接地址', 'error');
        return;
    }

    const linkHtml = `<a href="${url}" ${target ? `target="${target}"` : ''}>${text}</a>`;

    const editor = document.getElementById('solutionContent');
    const selection = window.getSelection();

    if (selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        const linkNode = document.createElement('span');
        linkNode.innerHTML = linkHtml;
        range.deleteContents();
        range.insertNode(linkNode);
    } else {
        editor.innerHTML += linkHtml;
    }

    updateCharCount();
    closeLinkInsertModal();
}

// 关闭图片上传模态框
function closeImageUploadModal() {
    document.getElementById('imageUploadModal').style.display = 'none';
    document.getElementById('contentImageUpload').value = '';
    document.getElementById('imageAltText').value = '';
    document.getElementById('contentImagePreviewContainer').style.display = 'none';
    currentImageData = null;
}

// 关闭链接插入模态框
function closeLinkInsertModal() {
    document.getElementById('linkInsertModal').style.display = 'none';
}

// ================ 其他解决方案功能 ================

// 删除解决方案
function deleteSolution(id) {
    if (confirm('确定要删除这个解决方案吗？此操作不可恢复。')) {
        const index = solutions.findIndex(s => s.id === id);
        if (index !== -1) {
            solutions.splice(index, 1);
            renderSolutionsTable();
            showMessage('解决方案已删除', 'success');
        }
    }
}

// 预览解决方案
function previewSolution(id) {
    const solution = solutions.find(s => s.id === id);
    if (!solution) return;

    // 在新窗口中打开预览
    const previewWindow = window.open('', '_blank');
    previewWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${solution.title} - 预览</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; padding: 20px; max-width: 800px; margin: 0 auto; }
                h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
                .solution-meta { color: #666; margin-bottom: 20px; }
                .solution-content img { max-width: 100%; height: auto; }
                .solution-content { margin-top: 20px; }
            </style>
        </head>
        <body>
            <h1>${solution.title}</h1>
            <div class="solution-meta">
                <p><strong>关联产品：</strong>${solution.productName || '无'}</p>
                <p><strong>创建时间：</strong>${solution.createdAt}</p>
            </div>
            <div class="solution-summary">
                <p><strong>方案摘要：</strong>${solution.summary || '暂无摘要'}</p>
            </div>
            <div class="solution-content">
                ${solution.content}
            </div>
        </body>
        </html>
    `);
    previewWindow.document.close();
}

// 搜索解决方案
function searchSolutions() {
    const searchTerm = document.getElementById('solutionsSearch').value.toLowerCase();

    if (!searchTerm) {
        renderSolutionsTable();
        return;
    }

    const filteredSolutions = solutions.filter(solution =>
        solution.title.toLowerCase().includes(searchTerm) ||
        (solution.summary && solution.summary.toLowerCase().includes(searchTerm)) ||
        (solution.productName && solution.productName.toLowerCase().includes(searchTerm))
    );

    const solutionsList = document.getElementById('solutionsList');

    if (filteredSolutions.length === 0) {
        solutionsList.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">
                    <div class="empty-state">
                        <i class="fas fa-search"></i>
                        <p>未找到匹配的解决方案</p>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    let html = '';

    filteredSolutions.forEach(solution => {
        html += `
            <tr>
                <td>${solution.id}</td>
                <td>
                    <div class="solution-title">${solution.title}</div>
                    <div class="text-muted small">${solution.summary || '暂无描述'}</div>
                </td>
                <td>${solution.productName || '未关联'}</td>
                <td>${solution.order}</td>
                <td>${solution.createdAt}</td>
                <td>
                    <span class="status-badge ${solution.status ? 'status-active' : 'status-inactive'}">
                        ${solution.status ? '启用' : '禁用'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="editSolution(${solution.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-info" onclick="previewSolution(${solution.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteSolution(${solution.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });

    solutionsList.innerHTML = html;
}

// ================ 页面初始化 ================

// 监听编辑器内容变化
document.addEventListener('DOMContentLoaded', function() {
    // 监听编辑器内容变化
    const editor = document.getElementById('solutionContent');
    if (editor) {
        editor.addEventListener('input', updateCharCount);
        editor.addEventListener('paste', function(e) {
            // 处理粘贴事件，清理格式
            e.preventDefault();
            const text = (e.originalEvent || e).clipboardData.getData('text/plain');
            document.execCommand('insertText', false, text);
            updateCharCount();
        });

        // 初始字符计数
        setTimeout(updateCharCount, 100);
    }

    // 监听模态框关闭事件
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.style.display = 'none';
            }
        });
    });
});

// ====== 全局函数 ======
function showDashboard() {
    hideAllPages();

    const dashboardPage = document.getElementById('dashboardPage');
    const productsPage = document.getElementById('productsPage');
    const currentPageTitle = document.getElementById('currentPageTitle');

    if (dashboardPage && productsPage && currentPageTitle) {
        dashboardPage.style.display = 'block';
        productsPage.style.display = 'none';
        currentPageTitle.textContent = '仪表板';
        AppInitializer.updateActiveMenu('dashboard');
        AppInitializer.refreshDashboard();
    }
}

function showProductManagement() {
    const dashboardPage = document.getElementById('dashboardPage');
    const productsPage = document.getElementById('productsPage');
    const currentPageTitle = document.getElementById('currentPageTitle');

    if (dashboardPage && productsPage && currentPageTitle) {
        dashboardPage.style.display = 'none';
        productsPage.style.display = 'block';
        currentPageTitle.textContent = '产品管理';
        AppInitializer.updateActiveMenu('products');
        ProductManager.loadProducts();
    }
}

function toggleSidebar() {
    const sidebar = document.querySelector('.admin-sidebar');
    const main = document.querySelector('.admin-main');
    sidebar.classList.toggle('collapsed');
    main.classList.toggle('expanded');
}
let currentSolutionId = null;

function openAddSolutionModal() {
    document.getElementById('solutionModalTitle').textContent = '添加解决方案';
    document.getElementById('solutionId').value = '';
    document.getElementById('solutionForm').reset();
    document.getElementById('solutionContent').innerHTML = '<p>请输入解决方案详细内容...</p>';
    document.getElementById('solutionModal').style.display = 'block';
}

function openEditSolutionModal(id) {
    currentSolutionId = id;
    document.getElementById('solutionModalTitle').textContent = '编辑解决方案';

    // 加载解决方案数据
    fetch(`/api/solutions/${id}`)
        .then(response => response.json())
        .then(data => {
            document.getElementById('solutionId').value = data.id;
            document.getElementById('solutionTitle').value = data.title;
            document.getElementById('solutionProduct').value = data.productId || '';
            document.getElementById('solutionOrder').value = data.displayOrder || 0;
            document.getElementById('solutionStatus').value = data.status;
            document.getElementById('solutionSummary').value = data.summary || '';
            document.getElementById('solutionContent').innerHTML = data.content || '';

            // 封面图片预览
            if (data.coverImage) {
                document.getElementById('solutionCoverPreview').innerHTML =
                    `<img src="${data.coverImage}" alt="封面图片">`;
            }

            document.getElementById('solutionModal').style.display = 'block';
        });
}

function closeSolutionModal() {
    document.getElementById('solutionModal').style.display = 'none';
    currentSolutionId = null;
}

function saveSolution() {
    const btn = document.getElementById('saveSolutionBtn');
    const btnText = document.getElementById('saveSolutionBtnText');
    const btnLoading = document.getElementById('saveSolutionBtnLoading');

    btn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline-block';

    const formData = new FormData();
    const solutionId = document.getElementById('solutionId').value;

    formData.append('title', document.getElementById('solutionTitle').value);
    formData.append('productId', document.getElementById('solutionProduct').value);
    formData.append('displayOrder', document.getElementById('solutionOrder').value);
    formData.append('status', document.getElementById('solutionStatus').value);
    formData.append('summary', document.getElementById('solutionSummary').value);
    formData.append('content', document.getElementById('solutionContent').innerHTML);

    const coverFile = document.getElementById('solutionCoverUpload').files[0];
    if (coverFile) {
        formData.append('coverImage', coverFile);
    }

    const url = solutionId ? `/api/solutions/${solutionId}` : '/api/solutions';
    const method = solutionId ? 'PUT' : 'POST';

    fetch(url, {
        method: method,
        body: formData
    })
        .then(response => response.json())
        .then(data => {
            showMessage('解决方案保存成功！', 'success');
            closeSolutionModal();
            loadSolutions();
        })
        .catch(error => {
            showMessage('保存失败：' + error.message, 'error');
        })
        .finally(() => {
            btn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
        });
}
function loadSolutions() {
    fetch('/api/solutions')
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('solutionsList');
            tbody.innerHTML = '';

            data.forEach(solution => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${solution.id}</td>
                    <td>${solution.title}</td>
                    <td>${solution.productName || '未关联'}</td>
                    <td>${solution.displayOrder}</td>
                    <td>${new Date(solution.createdAt).toLocaleDateString()}</td>
                    <td>
                        <span class="status-badge status-${solution.status ? 'active' : 'inactive'}">
                            ${solution.status ? '启用' : '禁用'}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-edit" onclick="openEditSolutionModal(${solution.id})">
                            编辑
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteSolution(${solution.id})">
                            删除
                        </button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        });
}function formatText(command) {
    document.execCommand(command, false, null);
    updateCharCount();
}

function updateCharCount() {
    const content = document.getElementById('solutionContent');
    const text = content.innerText;
    document.getElementById('contentCharCount').textContent = text.length;
}

// 初始化函数
function initAdmin() {
    // 检查API状态
    checkApiStatus();

    // 加载产品选项
    loadProductOptions();

    // 显示仪表板
    showDashboard();

    // 设置自动检查API状态
    setInterval(checkApiStatus, 60000);
}

function showSolutionsManagement() {

    hideAllPages();
    document.getElementById('solutionsPage').style.display = 'block';
    document.getElementById('currentPageTitle').innerText = '解决方案管理';
    updateActiveMenu('solutions');
    loadSolutions();
}
function hideAllPages() {
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(page => page.style.display = 'none');
}
function updateActiveMenu(activeId) {
    document.querySelectorAll('.menu-item, .menu-product').forEach(item => {
        item.classList.remove('active');
    });
}


function showNotifications() {
    alert('你有3条新通知！\n1. 系统更新提醒\n2. 新用户注册\n3. 产品审核通过');
}

// ====== 快捷函数别名 ======
function openAddProductModal() { ModalManager.openAddProductModal(); }
function editProduct(id) { ModalManager.openEditProductModal(id); }
function closeProductModal() { ModalManager.closeProductModal(); }
function toggleImageType() { ModalManager.toggleImageType(); }
function updateIconPreview() { ModalManager.updateIconPreview(); }
function updateUrlPreview() { ModalManager.updateUrlPreview(); }
function previewUrlImage() { ModalManager.previewUrlImage(); }
function triggerFileUpload() { ModalManager.triggerFileUpload(); }
function handleFileSelect(event) { ModalManager.handleFileSelect(event); }
function addFeature(value) { ModalManager.addFeature(value); }
function removeFeature(button) { ModalManager.removeFeature(button); }
function saveProduct() { ModalManager.saveProduct(); }
function deleteProduct(id) { ModalManager.deleteProduct(id); }
function searchProducts() { ProductManager.searchProducts(); }
function prevPage() { ProductManager.prevPage(); }
function nextPage() { ProductManager.nextPage(); }
function changePageSize() { ProductManager.changePageSize(); }
function showSystemInfo() { SystemManager.showSystemInfo(); }
function closeSystemInfoModal() { SystemManager.closeSystemInfoModal(); }
function logout() {
    if (confirm('确定要退出系统吗？')) {
        localStorage.clear();
        alert('已退出系统');
        window.location.href = 'index.html';
    }
}
function showHelp() {
    alert('帮助文档\n\n1. 添加产品：点击"添加新产品"按钮\n2. 编辑产品：点击产品行的"编辑"按钮\n3. 删除产品：点击产品行的"删除"按钮\n4. 上传图片：支持拖放上传\n5. 搜索产品：在搜索框中输入关键词\n\n如需更多帮助，请联系系统管理员。');
}

// ====== 启动应用 ======
document.addEventListener('DOMContentLoaded', () => {
    AppInitializer.init();
});