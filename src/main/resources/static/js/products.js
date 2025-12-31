// 产品数据管理 - 适配新API版本
class ProductManager {
    constructor() {
        this.apiEndpoint = '/api/products';
        this.productsData = null;
        this.isLoading = false;
        this.init();
    }

    init() {
        this.loadProducts();
        this.bindEvents();
    }

    // 绑定事件
    bindEvents() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.btn-consult')) {
                this.handleConsultClick(e);
            }
            if (e.target.closest('.btn-retry')) {
                e.preventDefault();
                this.loadProducts();
            }
        });
    }

    // 加载产品数据
    async loadProducts() {
        if (this.isLoading) return;

        this.isLoading = true;
        this.showLoading();

        try {
            let formattedData;

            try {
                const response = await fetch(this.apiEndpoint);
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const rawData = await response.json();
                console.log('API返回数据:', rawData);

                // 直接处理数据，不再调用外部DataFormatter
                formattedData = this.formatProductData(rawData);

            } catch (apiError) {
                console.warn('API请求失败:', apiError.message);
                formattedData = this.loadMockData();
            }

            if (formattedData.success) {
                this.productsData = formattedData;
                this.renderProducts(formattedData.data.categories);
            } else {
                this.showError(formattedData.message || "数据格式错误");
            }

        } catch (error) {
            console.error('加载产品数据失败:', error);
            this.showError('加载失败，请刷新重试');
        } finally {
            this.isLoading = false;
        }
    }

    // 格式化产品数据
    formatProductData(responseData) {
        try {
            if (!responseData) {
                throw new Error('API返回空数据');
            }

            let categories = [];

            // 处理数组格式的数据
            if (Array.isArray(responseData)) {
                categories = responseData.map(item => this.mapApiToCategory(item));
            }
            // 处理对象格式的数据
            else if (responseData.data && Array.isArray(responseData.data)) {
                categories = responseData.data.map(item => this.mapApiToCategory(item));
            }
            // 其他格式
            else {
                console.warn('不支持的API数据格式:', responseData);
                return {
                    success: false,
                    message: '不支持的API数据格式',
                    data: { categories: [] }
                };
            }

            return {
                success: true,
                message: "产品数据获取成功",
                data: { categories }
            };

        } catch (error) {
            console.error('格式化数据时出错:', error);
            return {
                success: false,
                message: error.message || "数据格式化失败",
                data: { categories: [] }
            };
        }
    }

    // 将API返回的数据项映射到前端分类格式
    mapApiToCategory(apiItem) {
        // 根据实际API字段映射
        const mappedItem = {
            id: apiItem.id || 0,
            name: apiItem.title || apiItem.name || '未命名产品',
            description: apiItem.description || apiItem.desc || '',
            image: this.getImageUrl(apiItem.imageUrl || apiItem.image),
            icon: this.getIconClass(apiItem.icon),
            docs: apiItem.docs || apiItem.document || '#',
            driver: apiItem.driver || '#',
            link: apiItem.link || `#product-${apiItem.id || 0}`
        };

        console.log('映射后的数据:', mappedItem);
        return mappedItem;
    }

    // 获取图片URL
    getImageUrl(imagePath) {
        if (!imagePath) {
            return 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80';
        }

        // 如果已经是完整URL，直接返回
        if (imagePath.startsWith('http')) {
            return imagePath;
        }

        // 如果是相对路径，添加基础URL
        if (imagePath.startsWith('/')) {
            return `${window.location.origin}${imagePath}`;
        }

        // 其他情况，假设是上传的文件路径
        return `/uploads/${imagePath}`;
    }

    // 获取图标类名
    getIconClass(iconName) {
        // 图标映射表
        const iconMapping = {
            'thermometer': 'fas fa-thermometer-half',
            'temperature': 'fas fa-thermometer-half',
            'humidity': 'fas fa-tint',
            'pressure': 'fas fa-tachometer-alt',
            'interface': 'fas fa-plug',
            'security': 'fas fa-shield-alt',
            'default': 'fas fa-microchip'
        };

        if (!iconName) return iconMapping.default;

        // 如果已经是完整的Font Awesome类名
        if (iconName.includes('fa-')) {
            // 确保有fas前缀
            return iconName.startsWith('fas ') || iconName.startsWith('fab ') || iconName.startsWith('far ')
                ? iconName
                : `fas ${iconName}`;
        }

        // 根据关键词映射
        const iconLower = iconName.toLowerCase();
        for (const [key, iconClass] of Object.entries(iconMapping)) {
            if (iconLower.includes(key)) {
                return iconClass;
            }
        }

        return iconMapping.default;
    }

    // 加载模拟数据
    loadMockData() {
        return {
            success: true,
            message: "产品数据获取成功",
            data: {
                categories: [
                    {
                        id: 1,
                        name: "温度传感器芯片",
                        description: "高精度温度传感芯片",
                        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
                        icon: "fas fa-thermometer-half",
                        docs: "温度传感器芯片数据手册.pdf",
                        driver: "温度传感器驱动v1.2.zip",
                        link: "temperature-sensors.html"
                    }
                ]
            }
        };
    }

    // 渲染产品列表
    renderProducts(categories) {
        const container = document.getElementById('product-categories');
        if (!container) {
            console.error('找不到产品容器元素');
            return;
        }

        container.innerHTML = '';

        if (!categories || categories.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>暂无产品数据</h3>
                    <p>当前没有可展示的产品</p>
                </div>
            `;
            return;
        }

        const fragment = document.createDocumentFragment();

        categories.forEach(category => {
            const productCard = this.createProductCard(category);
            if (productCard) {
                fragment.appendChild(productCard);
            }
        });

        container.appendChild(fragment);
    }

    // 创建产品卡片
    createProductCard(category) {
        if (!category) return null;

        const safeCategory = {
            id: category.id || Date.now(),
            name: category.name || '未命名产品',
            description: category.description || '',
            image: category.image || 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
            icon: category.icon || 'fas fa-microchip',
            docs: category.docs || '#',
            driver: category.driver || '#',
            link: category.link || '#'
        };

        const card = document.createElement('div');
        card.className = 'product-category-card';
        card.dataset.productId = safeCategory.id;

        card.innerHTML = `
            <div class="category-image">
                <img src="${safeCategory.image}" 
                     alt="${safeCategory.name}" 
                     loading="lazy"
                     onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80'">
            </div>
            <div class="category-content">
                <div class="category-header">
                    <div class="category-icon">
                        <i class="${safeCategory.icon}"></i>
                    </div>
                    <h3>${safeCategory.name}</h3>
                </div>
                <p class="category-description">${safeCategory.description}</p>
                <div class="category-actions">
                    <a href="${safeCategory.docs}" class="btn-docs" target="_blank">
                        <i class="fas fa-file-pdf"></i> 数据手册
                    </a>
                    <button class="btn-consult" data-product="${safeCategory.name}">
                        <i class="fas fa-comment"></i> 咨询
                    </button>
                </div>
            </div>
        `;

        card.addEventListener('click', (e) => {
            if (!e.target.closest('.btn-docs, .btn-driver, .btn-consult')) {
                if (safeCategory.link && safeCategory.link !== '#') {
                    window.location.href = safeCategory.link;
                }
            }
        });

        return card;
    }

    // 显示加载状态
    showLoading() {
        const container = document.getElementById('product-categories');
        if (!container) return;

        container.innerHTML = `
            <div class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>正在加载产品数据...</p>
            </div>
        `;
    }

    // 显示错误信息
    showError(message) {
        const container = document.getElementById('product-categories');
        if (!container) return;

        container.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${message}</p>
                <button class="btn-retry">
                    <i class="fas fa-redo"></i> 重新加载
                </button>
            </div>
        `;
    }

    // 处理咨询按钮点击
    handleConsultClick(e) {
        e.preventDefault();
        e.stopPropagation();

        const button = e.target.closest('.btn-consult');
        if (!button) return;

        const productName = button.dataset.product;
        this.openConsultationDialog(productName);
    }

    // 打开咨询对话框
    openConsultationDialog(productName) {
        alert(`咨询产品: ${productName}\n功能开发中，请联系客服`);
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('product-categories')) {
        window.productManager = new ProductManager();
    }
});