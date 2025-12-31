// 前台产品详情页功能

// API基础URL（根据实际情况修改）
const API_BASE_URL = 'http://localhost:3000/api';

// 解决方案数据存储
let currentSolutions = [];

// 加载产品详情
async function loadProductDetails(productId) {
    try {
        // 这里应该调用真实的产品API
        // const response = await fetch(`${API_BASE_URL}/products/${productId}`);
        // const product = await response.json();

        // 模拟产品数据
        const product = await getMockProductData(productId);

        // 更新页面内容
        document.getElementById('productTitle').textContent = product.name;
        document.getElementById('productName').textContent = product.name;
        document.getElementById('productId').textContent = product.id;
        document.getElementById('productCategory').textContent = product.category || '传感器';
        document.getElementById('productDescription').textContent = product.description;

        // 更新产品图片
        const productImage = document.getElementById('productMainImage');
        if (product.image) {
            productImage.src = product.image;
            productImage.alt = product.name;
        }

        // 更新产品特性
        const featuresList = document.getElementById('productFeatures');
        featuresList.innerHTML = '';

        if (product.features && product.features.length > 0) {
            product.features.forEach(feature => {
                const li = document.createElement('li');
                li.textContent = feature;
                featuresList.appendChild(li);
            });
        }

    } catch (error) {
        console.error('加载产品详情失败:', error);
        showMessage('加载产品信息失败，请稍后重试', 'error');
    }
}

// 加载产品相关解决方案
async function loadProductSolutions(productId) {
    try {
        // 显示加载状态
        document.getElementById('loadingSolutions').style.display = 'block';
        document.getElementById('solutionsGrid').innerHTML = '';
        document.getElementById('noSolutions').style.display = 'none';

        // 这里应该调用真实的解决方案API
        // const response = await fetch(`${API_BASE_URL}/solutions?productId=${productId}`);
        // const solutions = await response.json();

        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 800));

        // 模拟解决方案数据
        const solutions = await getMockSolutionsData(productId);

        // 存储解决方案数据
        currentSolutions = solutions;

        // 隐藏加载状态
        document.getElementById('loadingSolutions').style.display = 'none';

        // 如果有解决方案，则显示
        if (solutions && solutions.length > 0) {
            renderSolutions(solutions);
        } else {
            // 显示无解决方案提示
            document.getElementById('noSolutions').style.display = 'block';
        }

    } catch (error) {
        console.error('加载解决方案失败:', error);
        document.getElementById('loadingSolutions').style.display = 'none';
        showMessage('加载解决方案失败，请稍后重试', 'error');
    }
}

// 渲染解决方案到页面
function renderSolutions(solutions) {
    const solutionsGrid = document.getElementById('solutionsGrid');
    solutionsGrid.innerHTML = '';

    solutions.forEach(solution => {
        const solutionCard = createSolutionCard(solution);
        solutionsGrid.appendChild(solutionCard);
    });
}

// 创建解决方案卡片
function createSolutionCard(solution) {
    const card = document.createElement('div');
    card.className = 'solution-card';
    card.dataset.id = solution.id;

    // 设置点击事件
    card.addEventListener('click', () => openSolutionDetail(solution.id));

    // 构建卡片HTML
    card.innerHTML = `
        <div class="solution-card-header">
            <img src="${solution.coverImage || 'images/solution-placeholder.jpg'}" alt="${solution.title}">
        </div>
        <div class="solution-card-body">
            <h3>${solution.title}</h3>
            <p>${solution.summary || '暂无描述...'}</p>
        </div>
        <div class="solution-card-footer">
            <div class="solution-meta">
                <span><i class="fas fa-calendar"></i> ${solution.createdAt || '未知'}</span>
                <span><i class="fas fa-eye"></i> ${solution.views || 0}</span>
            </div>
            <button class="btn-view-solution" onclick="event.stopPropagation(); openSolutionDetail(${solution.id})">
                查看详情
            </button>
        </div>
    `;

    return card;
}

// 打开解决方案详情
function openSolutionDetail(solutionId) {
    const solution = currentSolutions.find(s => s.id === solutionId);
    if (!solution) return;

    // 更新模态框内容
    document.getElementById('solutionModalTitle').textContent = solution.title;
    document.getElementById('solutionModalName').textContent = solution.title;
    document.getElementById('solutionModalSummary').textContent = solution.summary || '';
    document.getElementById('solutionModalDate').textContent = solution.createdAt || '未知';
    document.getElementById('solutionModalProduct').textContent = solution.productName || '未指定';

    // 更新封面图片
    const coverImg = document.querySelector('#solutionModalCover img');
    if (solution.coverImage) {
        coverImg.src = solution.coverImage;
        coverImg.alt = solution.title;
    }

    // 更新解决方案内容
    const contentDiv = document.getElementById('solutionModalContent');
    contentDiv.innerHTML = solution.content || '<p>暂无详细内容</p>';

    // 显示模态框
    document.getElementById('solutionDetailModal').style.display = 'block';

    // 记录查看次数（模拟）
    if (!solution.views) solution.views = 0;
    solution.views++;

    // 更新卡片上的查看次数
    const viewCountSpan = document.querySelector(`.solution-card[data-id="${solutionId}"] .solution-meta span:nth-child(2)`);
    if (viewCountSpan) {
        viewCountSpan.innerHTML = `<i class="fas fa-eye"></i> ${solution.views}`;
    }
}

// 关闭解决方案详情模态框
function closeSolutionDetailModal() {
    document.getElementById('solutionDetailModal').style.display = 'none';
}

// 咨询解决方案
function contactAboutSolution() {
    const solutionTitle = document.getElementById('solutionModalTitle').textContent;
    window.location.href = `contact.html?subject=咨询解决方案: ${encodeURIComponent(solutionTitle)}`;
}

// 加载相关产品
async function loadRelatedProducts(productId) {
    try {
        // 这里应该调用真实的相关产品API
        // const response = await fetch(`${API_BASE_URL}/products/related/${productId}`);
        // const relatedProducts = await response.json();

        // 模拟相关产品数据
        const relatedProducts = await getMockRelatedProducts(productId);
        const relatedProductsGrid = document.getElementById('relatedProducts');

        if (relatedProducts && relatedProducts.length > 0) {
            relatedProductsGrid.innerHTML = '';

            relatedProducts.forEach(product => {
                const productCard = document.createElement('div');
                productCard.className = 'related-product-card';
                productCard.innerHTML = `
                    <img src="${product.image || 'images/product-placeholder.jpg'}" alt="${product.name}">
                    <h4>${product.name}</h4>
                `;

                // 添加点击事件
                productCard.addEventListener('click', () => {
                    window.location.href = `product-detail.html?id=${product.id}`;
                });

                relatedProductsGrid.appendChild(productCard);
            });
        }
    } catch (error) {
        console.error('加载相关产品失败:', error);
    }
}

// 显示消息提示
function showMessage(message, type = 'info') {
    // 创建消息提示元素
    const messageDiv = document.createElement('div');
    messageDiv.className = `front-message front-message-${type}`;
    messageDiv.textContent = message;

    // 添加到页面顶部
    document.body.appendChild(messageDiv);

    // 显示消息
    setTimeout(() => {
        messageDiv.classList.add('show');
    }, 10);

    // 3秒后自动隐藏
    setTimeout(() => {
        messageDiv.classList.remove('show');
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 300);
    }, 3000);
}

// 添加消息提示的CSS（动态注入）
const messageStyles = `
.front-message {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 4px;
    color: white;
    z-index: 2000;
    opacity: 0;
    transform: translateX(100%);
    transition: opacity 0.3s, transform 0.3s;
    max-width: 300px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.front-message.show {
    opacity: 1;
    transform: translateX(0);
}

.front-message-info {
    background-color: var(--info-color);
}

.front-message-success {
    background-color: var(--success-color);
}

.front-message-error {
    background-color: var(--danger-color);
}

.front-message-warning {
    background-color: var(--warning-color);
    color: #212529;
}
`;

// 注入CSS样式
const styleSheet = document.createElement('style');
styleSheet.textContent = messageStyles;
document.head.appendChild(styleSheet);

// 模拟产品数据（实际使用时应该替换为真实API调用）
function getMockProductData(productId) {
    const products = {
        1: {
            id: 1,
            name: "高精度温度传感器",
            category: "温度传感器",
            description: "本产品采用先进的温度传感技术，能够精确测量环境温度变化，适用于工业自动化、环境监测等多种场景。",
            image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop",
            features: [
                "测量范围：-50°C 到 300°C",
                "精度：±0.1°C",
                "响应时间：< 1秒",
                "输出信号：4-20mA / 0-10V",
                "防护等级：IP67"
            ]
        },
        2: {
            id: 2,
            name: "数字压力传感器",
            category: "压力传感器",
            description: "高精度数字压力传感器，适用于工业过程控制、液压系统监测等领域。",
            image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&h=400&fit=crop",
            features: [
                "测量范围：0-100MPa",
                "精度：±0.25% FS",
                "输出：RS485/Modbus",
                "工作温度：-20°C 到 85°C",
                "过载能力：150% FS"
            ]
        },
        3: {
            id: 3,
            name: "温湿度一体传感器",
            category: "环境传感器",
            description: "集温度和湿度测量于一体的智能传感器，适用于楼宇自动化、农业温室等环境监测场景。",
            image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&h=400&fit=crop",
            features: [
                "温度范围：-40°C 到 85°C",
                "湿度范围：0-100% RH",
                "精度：温度±0.3°C，湿度±2% RH",
                "输出：I2C / SPI",
                "低功耗设计"
            ]
        }
    };

    return products[productId] || products[1];
}

// 模拟解决方案数据
function getMockSolutionsData(productId) {
    const solutions = {
        1: [
            {
                id: 101,
                title: "工业锅炉温度监控系统",
                summary: "针对工业锅炉设备设计的温度监控解决方案，实现实时温度监测、报警和数据分析。",
                coverImage: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=450&fit=crop",
                content: `<h2>工业锅炉温度监控系统</h2>
                <p>本方案针对工业锅炉设备的温度监控需求，提供全方位的温度监测与管理服务。</p>
                <h3>方案特点</h3>
                <ul>
                    <li><strong>实时监测：</strong>24小时不间断监测锅炉各关键部位温度</li>
                    <li><strong>多级报警：</strong>温度异常时及时发出声光报警和短信通知</li>
                    <li><strong>数据分析：</strong>记录历史数据，生成温度变化趋势图</li>
                    <li><strong>远程访问：</strong>支持通过PC端和移动端远程查看数据</li>
                </ul>
                <h3>系统架构</h3>
                <p>系统由温度传感器、数据采集器、通信模块和监控平台组成。</p>
                <img src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=400&fit=crop" alt="系统架构示意图">
                <h3>应用场景</h3>
                <p>适用于各类工业锅炉、加热炉、反应釜等设备的温度监控。</p>`,
                productName: "高精度温度传感器",
                createdAt: "2024-03-15",
                views: 42
            },
            {
                id: 102,
                title: "冷链物流温度追溯系统",
                summary: "为冷链物流企业提供的全程温度追溯解决方案，确保运输过程中温度符合要求。",
                coverImage: "https://images.unsplash.com/photo-1542744095-fcf48d80b0fd?w=800&h=450&fit=crop",
                content: `<h2>冷链物流温度追溯系统</h2>
                <p>本方案针对冷链物流企业的温度监控需求，提供从仓库到目的地的全程温度追溯服务。</p>
                <h3>核心功能</h3>
                <ol>
                    <li><strong>实时定位：</strong>GPS定位与温度数据同步记录</li>
                    <li><strong>温度监控：</strong>全程监控运输车厢内温度变化</li>
                    <li><strong>报警管理：</strong>温度超出设定范围立即报警</li>
                    <li><strong>报告生成：</strong>自动生成运输过程温度报告</li>
                </ol>
                <h3>实施效果</h3>
                <p>通过本方案的实施，客户企业的冷链运输合格率从85%提升到99.5%。</p>`,
                productName: "高精度温度传感器",
                createdAt: "2024-03-10",
                views: 28
            }
        ],
        2: [
            {
                id: 201,
                title: "液压系统压力监测方案",
                summary: "为工程机械液压系统设计的压力监测解决方案，预防系统故障，延长设备寿命。",
                coverImage: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&h=450&fit=crop",
                content: `<h2>液压系统压力监测方案</h2>
                <p>针对工程机械液压系统的压力监测需求，提供实时压力监测和预警服务。</p>
                <h3>方案优势</h3>
                <ul>
                    <li>实时监测液压系统工作压力</li>
                    <li>预警压力异常，预防系统故障</li>
                    <li>延长液压元件使用寿命</li>
                    <li>降低设备维护成本</li>
                </ul>`,
                productName: "数字压力传感器",
                createdAt: "2024-03-12",
                views: 35
            }
        ],
        3: [
            {
                id: 301,
                title: "智能温室环境控制系统",
                summary: "为现代化农业温室提供的温湿度环境控制解决方案，实现作物生长环境最优化。",
                coverImage: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=450&fit=crop",
                content: `<h2>智能温室环境控制系统</h2>
                <p>本方案通过温湿度传感器实时监测温室环境，自动控制通风、加湿、加热等设备，为作物生长创造最佳环境。</p>
                <h3>系统功能</h3>
                <ul>
                    <li><strong>环境监测：</strong>实时监测温室内温度、湿度</li>
                    <li><strong>自动控制：</strong>根据设定参数自动调节环境设备</li>
                    <li><strong>远程管理：</strong>支持手机APP远程查看和控制</li>
                    <li><strong>数据记录：</strong>记录历史环境数据，分析生长趋势</li>
                </ul>`,
                productName: "温湿度一体传感器",
                createdAt: "2024-03-18",
                views: 51
            }
        ]
    };

    return solutions[productId] || solutions[1] || [];
}

// 模拟相关产品数据
function getMockRelatedProducts(productId) {
    const allProducts = [
        { id: 1, name: "高精度温度传感器", image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop" },
        { id: 2, name: "数字压力传感器", image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=400&h=300&fit=crop" },
        { id: 3, name: "温湿度一体传感器", image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=300&fit=crop" },
        { id: 4, name: "红外热成像传感器", image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400&h=300&fit=crop" },
        { id: 5, name: "气体检测传感器", image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=400&h=300&fit=crop" }
    ];

    // 返回除当前产品外的其他产品
    return allProducts.filter(product => product.id !== parseInt(productId)).slice(0, 4);
}

// 点击模态框外部关闭
document.addEventListener('click', function(event) {
    const solutionModal = document.getElementById('solutionDetailModal');
    if (event.target === solutionModal) {
        closeSolutionDetailModal();
    }
});

// ESC键关闭模态框
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeSolutionDetailModal();
    }
});