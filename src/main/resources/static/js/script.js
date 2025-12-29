
    const ProductAPI = {
    // API 配置
    API_CONFIG: {
    BASE_URL: 'http://localhost:8080/api',
    ENDPOINTS: {
    PRODUCTS: '/products'
},
    // 超时时间（毫秒）
    TIMEOUT: 5000,
    // 重试次数
    RETRY_COUNT: 3
},
    // 获取所有产品
    getAllProducts() {
    return new Promise((resolve, reject) => {
    // 立即返回一个 Promise，但内部使用异步操作
    this._fetchProductsWithRetry()
    .then(products => {
    resolve(products);
})
    .catch(error => {
    console.error('获取产品失败，使用本地缓存:', error);
    // 如果网络请求失败，使用本地存储的数据
    this._getProductsFromLocalStorage()
    .then(localProducts => {
    resolve(localProducts);
})
    .catch(localError => {
    reject(localError);
});
});
});
},
    // 使用重试机制获取产品数据
    async _fetchProductsWithRetry(retryCount = this.API_CONFIG.RETRY_COUNT) {
    for (let i = 0; i < retryCount; i++) {
    try {
    const response = await Promise.race([
    fetch(`${this.API_CONFIG.BASE_URL}${this.API_CONFIG.ENDPOINTS.PRODUCTS}`),
    new Promise((_, reject) =>
    setTimeout(() => reject(new Error('请求超时')), this.API_CONFIG.TIMEOUT)
    )
    ]);

    if (!response.ok) {
    throw new Error(`HTTP错误: ${response.status}`);
}

    const products = await response.json();

    // 处理图片 URL，确保兼容现有字段
    const processedProducts = this._processProductsForFrontend(products);

    // 更新本地存储作为备份
    localStorage.setItem('sensor_products', JSON.stringify(processedProducts));
    localStorage.setItem('products_last_sync', new Date().toISOString());

    return processedProducts;

} catch (error) {
    console.warn(`第 ${i + 1} 次请求失败:`, error.message);
    if (i === retryCount - 1) {
    throw error;
}
    // 等待一段时间后重试
    await this._sleep(1000 * (i + 1));
}
}
},
// 从本地存储获取产品
    _getProductsFromLocalStorage() {
    return new Promise((resolve) => {
    setTimeout(() => {
    const savedProducts = localStorage.getItem('sensor_products');
    if (savedProducts) {
    resolve(JSON.parse(savedProducts));
} else {
    // 默认产品数据 - 保持原有结构
    const defaultProducts = [
{
    id: 1,
    icon: 'fa-thermometer-half',
    title: '温度传感器',
    description: '高精度温度测量，适用于工业自动化、环境监测、医疗设备等领域。提供多种接口选择，支持远程监控和数据分析。',
    features: [
    '测量范围：-50°C 到 300°C',
    '精度：±0.1°C',
    '响应时间：＜1秒',
    '输出：4-20mA / 0-10V / RS485',
    '防护等级：IP67'
    ],
    imageType: 'icon',
    imageUrl: '',
    featured: true
},
{
    id: 2,
    icon: 'fa-tachometer-alt',
    title: '压力传感器',
    description: '适用于液体和气体压力测量，具有高稳定性和抗干扰能力。广泛应用于液压系统、气动设备、工业控制等领域。',
    features: [
    '测量范围：0-100MPa',
    '精度：±0.25% FS',
    '过载能力：150% FS',
    '介质兼容性：多种液体和气体',
    '长期稳定性：＜0.1%/年'
    ],
    imageType: 'url',
    imageUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    featured: false
},
{
    id: 3,
    icon: 'fa-tint',
    title: '湿度传感器',
    description: '高精度湿度测量，适用于农业、仓储、HVAC系统、气象监测等。采用数字信号输出，抗干扰能力强。',
    features: [
    '测量范围：0-100% RH',
    '精度：±2% RH',
    '温度补偿：自动',
    '长期稳定性：＜1% RH/年',
    '响应时间：＜10秒'
    ],
    imageType: 'icon',
    imageUrl: '',
    featured: false
},
{
    id: 4,
    icon: 'fa-ruler',
    title: '位移传感器',
    description: '高精度位移测量，适用于精密机械、自动化设备、机器人等应用。非接触式测量，寿命长，可靠性高。',
    features: [
    '测量范围：0-500mm',
    '分辨率：0.01mm',
    '线性度：±0.1%',
    '工作温度：-20°C 到 70°C',
    '重复精度：±0.05mm'
    ],
    imageType: 'url',
    imageUrl: 'https://images.unsplash.com/photo-1581094794329-c8112a89af12?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80',
    featured: true
},
{
    id: 5,
    icon: 'fa-lightbulb',
    title: '光学传感器',
    description: '用于检测物体存在、颜色识别、距离测量等光学应用。采用先进的光学技术，检测精度高，响应速度快。',
    features: [
    '检测距离：0-2米',
    '响应时间：＜10ms',
    '光源：红外/可见光',
    '输出：NPN/PNP开关量',
    '防护等级：IP65'
    ],
    imageType: 'icon',
    imageUrl: '',
    featured: false
},
{
    id: 6,
    icon: 'fa-vial',
    title: '气体传感器',
    description: '检测多种有毒有害气体，适用于环境监测、工业安全等领域。实时监控，预警功能，保障生产安全。',
    features: [
    '检测气体：CO、CO2、SO2、NOx等',
    '测量范围：0-1000ppm',
    '精度：±5%',
    '预热时间：＜30秒',
    '使用寿命：＞2年'
    ],
    imageType: 'url',
    imageUrl: 'https://images.unsplash.com/photo-1515191107209-c28698631303?ixlib=rb-4.0.3&auto=format&fit=crop&w=700&h=500&q=80',
    featured: false
}
    ];
    localStorage.setItem('sensor_products', JSON.stringify(defaultProducts));
    resolve(defaultProducts);
}
}, 300);
});
},
    _processProductsForFrontend(apiProducts) {
    if (!Array.isArray(apiProducts)) {
    console.error('API返回的数据格式不正确');
    return [];
}

    return apiProducts.map(product => {
    // 确保返回的数据包含所有必需字段
    return {
    id: product.id || product.product_id || Date.now(),
    icon: product.icon || product.icon_name || 'fa-image',
    title: product.title || product.name || product.product_name || '未命名产品',
    description: product.description || product.desc || product.product_desc || '暂无描述',
    features: this._normalizeFeatures(product.features || product.feature_list || product.specifications || []),
    imageType: product.imageType || product.image_type || 'icon',
    imageUrl: this._processImageUrl(product),
    featured: product.featured || product.is_featured || product.recommended || false
};
});
},

    // 标准化特性字段
    _normalizeFeatures(features) {
    if (Array.isArray(features)) {
    return features;
} else if (typeof features === 'string') {
    try {
    return JSON.parse(features);
} catch {
    return features.split(',').map(f => f.trim());
}
} else {
    return [];
}
},

    // 处理图片 URL
    _processImageUrl(product) {
    const imageUrl = product.imageUrl || product.image_url || product.image_path || '';
    const imageType = product.imageType || product.image_type || 'icon';

    console.log('处理图片URL:', { imageUrl, imageType, baseUrl: this.API_CONFIG.BASE_URL });

    // 如果已经有完整的 URL，直接返回
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    console.log('返回完整URL:', imageUrl);
    return imageUrl;
}

    // 如果是相对路径，转换为完整 URL
    if (imageUrl && imageUrl.trim() !== '') {
    if (imageType === 'upload') {
    // 对于上传的图片，构建正确的URL
    // 注意：这里假设上传的图片在 /uploads 目录下，且API服务器也在同一端口
    const baseUrl = this.API_CONFIG.BASE_URL;
    let uploadUrl = '';

    // 如果imageUrl已经以/uploads开头，直接拼接
    if (imageUrl.startsWith('/uploads/')) {
    uploadUrl = `${baseUrl.replace('/api', '')}${imageUrl}`;
}
    // 如果imageUrl以/uploads开头但没有斜杠
    else if (imageUrl.startsWith('uploads/')) {
    uploadUrl = `${baseUrl.replace('/api', '')}/${imageUrl}`;
}
    // 其他情况
    else {
    uploadUrl = `${baseUrl.replace('/api', '')}/uploads/${imageUrl}`;
}

    console.log('构建上传图片URL:', uploadUrl);
    return uploadUrl;
} else if (imageType === 'url') {
    // 对于外部URL，但可能是不完整的，尝试修复
    if (imageUrl.startsWith('//')) {
    return `http:${imageUrl}`;
}
    if (imageUrl.startsWith('/')) {
    return `${window.location.origin}${imageUrl}`;
}
}
}

    console.log('返回原始URL:', imageUrl);
    return imageUrl;
},
    // 工具函数：等待
    _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
},

    // 监听产品数据变化（可选）
    onProductsChange(callback) {
    // 可以添加轮询或 WebSocket 监听
    setInterval(async () => {
    try {
    const lastSync = localStorage.getItem('products_last_sync');
    const response = await fetch(`${this.API_CONFIG.BASE_URL}${this.API_CONFIG.ENDPOINTS.PRODUCTS}/last-update`);

    if (response.ok) {
    const data = await response.json();
    if (data.lastUpdate !== lastSync) {
    const products = await this.getAllProducts();
    callback(products);
}
}
} catch (error) {
    // 忽略轮询错误
}
}, 30000); // 每30秒检查一次更新
},

    // 手动同步数据（可选）
    async syncProducts() {
    try {
    const products = await this._fetchProductsWithRetry();
    return products;
} catch (error) {
    console.error('手动同步失败:', error);
    throw error;
}
}
};
    // ====== DOM元素缓存 ======
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mainNav = document.getElementById('mainNav');
    const contactForm = document.getElementById('contactForm');
    const productsGrid = document.getElementById('productsGrid');
    const loadingProducts = document.getElementById('loadingProducts');
    const imageViewer = document.getElementById('imageViewer');
    const viewerImage = document.getElementById('viewerImage');
    const imageCaption = document.getElementById('imageCaption');

    // ====== 移动端菜单切换 ======
    mobileMenuBtn.addEventListener('click', function() {
    mainNav.classList.toggle('active');
    const icon = this.querySelector('i');
    if (mainNav.classList.contains('active')) {
    icon.classList.remove('fa-bars');
    icon.classList.add('fa-times');
} else {
    icon.classList.remove('fa-times');
    icon.classList.add('fa-bars');
}
});

    // ====== 关闭移动端菜单（点击链接时） ======
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
    link.addEventListener('click', function() {
        if (mainNav.classList.contains('active')) {
            mainNav.classList.remove('active');
            const icon = mobileMenuBtn.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });
});

    // ====== 表单提交处理 ======
    contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    alert(`感谢 ${name} 的咨询！我们会尽快通过 ${email} 与您联系。`);
    contactForm.reset();
});

    // ====== 平滑滚动到锚点 ======
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});

    // ====== 图片查看器功能 ======
    function openImageViewer(imageUrl, title) {
    viewerImage.src = imageUrl;
    imageCaption.textContent = title;
    imageViewer.classList.add('active');
    document.body.style.overflow = 'hidden';
}

    function closeImageViewer() {
    imageViewer.classList.remove('active');
    document.body.style.overflow = 'auto';
}

    // 点击模态框外部关闭
    imageViewer.addEventListener('click', function(e) {
    if (e.target === imageViewer) {
    closeImageViewer();
}
});

    // ESC键关闭
    document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && imageViewer.classList.contains('active')) {
    closeImageViewer();
}
});

    // ====== 动态生成产品卡片 ======
    function renderProducts(products) {
    loadingProducts.style.display = 'none';
    productsGrid.innerHTML = '';

    console.log('开始渲染产品，数量:', products.length);

    products.forEach((product, index) => {
    console.log(`产品 ${index + 1}:`, {
    id: product.id,
    title: product.title,
    imageType: product.imageType,
    imageUrl: product.imageUrl,
    icon: product.icon,
    features: product.features?.length
});

    const productCard = document.createElement('div');
    productCard.className = `product-card ${product.featured ? 'featured' : ''}`;
    productCard.dataset.id = product.id;
    productCard.style.animationDelay = `${index * 0.1}s`;

    const featuresList = product.features ? product.features.map(feature =>
    `<li><i class="fas fa-check"></i>${feature}</li>`
    ).join('') : '';

    let imageContent = '';
    let imageTag = '';

    console.log('图片信息检查:', {
    hasImageType: !!product.imageType,
    imageType: product.imageType,
    hasImageUrl: !!product.imageUrl,
    imageUrl: product.imageUrl
});

    if (product.imageType === 'url' && product.imageUrl) {
    console.log('创建URL图片:', product.imageUrl);
    imageContent = `
                <img src="${product.imageUrl}"
                     alt="${product.title}"
                     onerror="console.error('URL图片加载失败:', this.src); this.onerror=null; this.parentElement.innerHTML='<i class=\'fas ${product.icon || 'fa-image'}\'></i>'"
                     onclick="openImageViewer('${product.imageUrl}', '${product.title}')"
                     style="cursor: zoom-in">
            `;
    imageTag = '<span class="image-tag">图片</span>';
} else if (product.imageType === 'upload' && product.imageUrl) {
    console.log('创建上传图片:', product.imageUrl);
    imageContent = `
                <img src="${product.imageUrl}"
                     alt="${product.title}"
                     onerror="console.error('上传图片加载失败:', this.src); this.onerror=null; this.parentElement.innerHTML='<i class=\'fas ${product.icon || 'fa-image'}\'></i>'"
                     onclick="openImageViewer('${product.imageUrl}', '${product.title}')"
                     style="cursor: zoom-in">
            `;
    imageTag = '<span class="image-tag upload">上传</span>';
} else {
    console.log('使用图标:', product.icon);
    imageContent = `<i class="fas ${product.icon || 'fa-image'}"></i>`;
    imageTag = '<span class="image-tag icon">图标</span>';
}

    productCard.innerHTML = `
            <div class="product-img-container">
                ${imageTag}
                <div class="product-img">
                    ${imageContent}
                </div>
            </div>
            <div class="product-content">
                <h3>${product.title || '未命名产品'}</h3>
                <p>${product.description || '暂无描述'}</p>
                ${featuresList ? `<ul class="product-features">${featuresList}</ul>` : ''}
                <div class="product-footer">
                    <a href="#contact" class="btn">咨询详情</a>
                    <small style="color: var(--gray-color);">ID: ${product.id}</small>
                </div>
            </div>
        `;

    productsGrid.appendChild(productCard);
});

    // 如果没有产品，显示提示信息
    if (products.length === 0) {
    productsGrid.innerHTML = `
            <div class="no-products" style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
                <i class="fas fa-box-open" style="font-size: 3rem; color: var(--gray-color); margin-bottom: 20px;"></i>
                <h3>暂无产品信息</h3>
                <p>请到后台管理页面添加产品</p>
                <a href="admin.html" class="btn" style="margin-top: 20px;">
                    <i class="fas fa-plus"></i> 添加产品
                </a>
            </div>
        `;
}
}

    // ====== 加载产品数据 ======
    async function loadProducts() {
    try {
    console.log('开始加载产品数据...');
    const products = await ProductAPI.getAllProducts();
    console.log('API返回的产品数据:', JSON.stringify(products, null, 2));

    // 检查每个产品的图片URL
    products.forEach((product, index) => {
    console.log(`产品 ${index + 1} 详情:`, {
    title: product.title,
    imageType: product.imageType,
    imageUrl: product.imageUrl,
    icon: product.icon,
    features: product.features
});
});

    renderProducts(products);
} catch (error) {
    console.error('加载产品失败:', error);
    loadingProducts.innerHTML = `
            <div style="color: #dc3545;">
                <i class="fas fa-exclamation-circle" style="font-size: 2rem; margin-bottom: 15px;"></i>
                <h3>加载产品失败</h3>
                <p>${error.message || '请检查网络连接'}</p>
                <button onclick="location.reload()" class="btn" style="margin-top: 15px;">
                    <i class="fas fa-redo"></i> 重新加载
                </button>
            </div>
        `;
}
}

    // ====== 页面加载完成后初始化 ======
    document.addEventListener('DOMContentLoaded', function() {
    loadProducts();

    // 监听产品数据变化
    ProductAPI.onProductsChange((products) => {
    renderProducts(products);
});
});

    // ====== 自适应网格调整 ======
    function adjustProductGrid() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    const containerWidth = grid.clientWidth;
    const cards = grid.querySelectorAll('.product-card');

    // 根据容器宽度动态调整
    if (containerWidth < 768) {
    // 移动端：单列布局
    grid.style.gridTemplateColumns = '1fr';
} else if (containerWidth < 1200) {
    // 平板：2列布局
    grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
} else {
    // 桌面：3列布局
    grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
}
}

    // 监听窗口大小变化
    window.addEventListener('resize', adjustProductGrid);
    window.addEventListener('load', adjustProductGrid);
