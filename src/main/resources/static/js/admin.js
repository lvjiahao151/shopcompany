// admin.js - 主入口文件
(function() {
    'use strict';

    // 全局变量
    let app = null;
    let modalController = null;

    // 初始化函数
    function init() {
        console.log('Admin system initializing...');

        // 初始化模态框
        initModalSystem();

        // 初始化事件监听
        initEventListeners();

        // 初始化数据
        initData();

        // 显示默认页面
        showPage('dashboard');

        console.log('Admin system initialized');
    }

    // 模态框系统
    function initModalSystem() {
        // 模态框事件监听
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeAllModals();
            }
        });

        document.addEventListener('click', function(e) {
            if (e.target.classList.contains('modal')) {
                closeModal(e.target.id);
            }
        });
    }

    // 初始化事件监听
    function initEventListeners() {
        // 侧边栏切换
        const sidebarToggle = document.querySelector('.sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', toggleSidebar);
        }

        // 退出登录
        const logoutBtn = document.querySelector('.logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', logout);
        }
    }

    // 初始化数据
    async function initData() {
        try {
            // 加载产品数据
            await loadProducts();

            // 更新仪表板
            updateDashboard();
        } catch (error) {
            console.error('初始化数据失败:', error);
            showMessage('数据加载失败，请刷新页面重试', 'error');
        }
    }

    // 加载产品数据
    async function loadProducts() {
        // 这里调用API
        console.log('Loading products...');
        // 模拟数据
        setTimeout(() => {
            updateProductCount(25);
        }, 1000);
    }

    // 更新产品数量
    function updateProductCount(count) {
        const totalProducts = document.getElementById('totalProducts');
        const activeProducts = document.getElementById('activeProducts');

        if (totalProducts) totalProducts.textContent = count;
        if (activeProducts) activeProducts.textContent = count - 5;
    }

    // 更新仪表板
    function updateDashboard() {
        const today = new Date();
        document.getElementById('todayProducts').textContent = '3';
        document.getElementById('monthViews').textContent = '1,245';
        document.getElementById('viewsChange').textContent = '+12%';
        document.getElementById('lastUpdateTime').textContent = today.toLocaleTimeString('zh-CN');
    }

    // ========== 页面管理函数 ==========
    function showPage(pageName) {
        console.log('Showing page:', pageName);

        // 隐藏所有页面
        document.querySelectorAll('.page-content').forEach(el => {
            el.style.display = 'none';
        });

        // 显示目标页面
        const targetPage = document.getElementById(pageName + 'Page');
        if (targetPage) {
            targetPage.style.display = 'block';
        }

        // 更新页面标题
        const pageTitles = {
            'dashboard': '仪表板',
            'products': '产品管理',
            'solutions': '解决方案管理',
            'statistics': '数据统计',
            'users': '用户管理',
            'settings': '系统设置',
            'logs': '日志管理',
            'permissions': '权限管理'
        };

        const titleElement = document.getElementById('currentPageTitle');
        if (titleElement) {
            titleElement.textContent = pageTitles[pageName] || pageName;
        }

        // 更新菜单激活状态
        updateMenuActiveState(pageName);
    }

    function updateMenuActiveState(activePage) {
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });

        const activeItem = document.querySelector(`[onclick*="${activePage}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    // ========== 模态框函数 ==========
    function openAddProductModal() {
        console.log('Opening product modal');
        const modal = document.getElementById('productModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';

            // 重置表单
            resetProductForm();
        }
    }

    function closeProductModal() {
        const modal = document.getElementById('productModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    function openAddSolutionModal() {
        console.log('Opening solution modal');
        const modal = document.getElementById('solutionModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    function closeSolutionModal() {
        const modal = document.getElementById('solutionModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    function showSystemInfo() {
        const modal = document.getElementById('systemInfoModal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';

            // 更新系统信息
            updateSystemInfo();
        }
    }

    function closeSystemInfoModal() {
        const modal = document.getElementById('systemInfoModal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    function closeAllModals() {
        closeProductModal();
        closeSolutionModal();
        closeSystemInfoModal();
    }

    function closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // ========== 产品表单函数 ==========
    function resetProductForm() {
        const form = document.getElementById('productForm');
        if (form) {
            form.reset();
            document.getElementById('modalTitle').textContent = '添加新产品';
            document.getElementById('productId').value = '';

            // 重置特性列表
            const featuresContainer = document.getElementById('featuresContainer');
            if (featuresContainer) {
                featuresContainer.innerHTML = `
                    <div class="feature-item">
                        <input type="text" class="form-control feature-input"
                               placeholder="例如：测量范围：-50°C 到 300°C" maxlength="200">
                        <button type="button" class="btn btn-danger btn-sm" onclick="removeFeature(this)">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                `;
            }

            // 重置字符计数
            updateCharCount();
        }
    }

    function updateIconPreview() {
        const iconSelect = document.getElementById('productIcon');
        const iconPreview = document.getElementById('iconPreview');
        if (iconSelect && iconPreview) {
            const iconClass = iconSelect.value;
            iconPreview.innerHTML = `<i class="fas ${iconClass}"></i>`;
        }
    }

    function toggleImageType() {
        const type = document.querySelector('input[name="imageType"]:checked').value;
        document.getElementById('iconTypeContent').style.display =
            type === 'icon' ? 'block' : 'none';
        document.getElementById('urlTypeContent').style.display =
            type === 'url' ? 'block' : 'none';
        document.getElementById('uploadTypeContent').style.display =
            type === 'upload' ? 'block' : 'none';
    }

    function triggerFileUpload() {
        const fileInput = document.getElementById('productImageUpload');
        if (fileInput) {
            fileInput.click();
        }
    }

    function handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            console.log('File selected:', file.name);
            // 这里可以添加文件预览逻辑
        }
    }

    function addFeature(value = '') {
        const featuresContainer = document.getElementById('featuresContainer');
        if (featuresContainer) {
            const featureItem = document.createElement('div');
            featureItem.className = 'feature-item';
            featureItem.innerHTML = `
                <input type="text" class="form-control feature-input"
                       placeholder="例如：测量范围：-50°C 到 300°C"
                       maxlength="200" value="${value}">
                <button type="button" class="btn btn-danger btn-sm" onclick="removeFeature(this)">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            featuresContainer.appendChild(featureItem);
        }
    }

    function removeFeature(button) {
        const featureItem = button.closest('.feature-item');
        if (featureItem) {
            featureItem.remove();
        }
    }

    function updateCharCount() {
        const textarea = document.getElementById('productDescription');
        const charCount = document.getElementById('charCount');
        if (textarea && charCount) {
            charCount.textContent = textarea.value.length;
        }
    }

    async function saveProduct() {
        console.log('Saving product...');

        const title = document.getElementById('productTitle')?.value.trim();
        const description = document.getElementById('productDescription')?.value.trim();

        if (!title) {
            showMessage('请输入产品名称', 'error');
            return;
        }

        if (!description) {
            showMessage('请输入产品描述', 'error');
            return;
        }

        // 模拟保存
        const saveBtn = document.getElementById('saveProductBtn');
        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 保存中...';
        }

        // 模拟API调用延迟
        setTimeout(() => {
            showMessage('产品保存成功', 'success');
            closeProductModal();

            // 重置按钮
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.innerHTML = '<span id="saveBtnText">保存产品</span>';
            }

            // 更新产品数量
            updateProductCount(26);
        }, 1500);
    }

    // ========== 系统信息 ==========
    function updateSystemInfo() {
        const now = new Date();
        document.getElementById('systemTime').textContent = now.toLocaleString('zh-CN');
        document.getElementById('productCount').textContent = '25';
        document.getElementById('lastUpdate').textContent = now.toLocaleString('zh-CN');
    }

    // ========== 其他功能函数 ==========
    function toggleSidebar() {
        const sidebar = document.getElementById('adminSidebar');
        if (sidebar) {
            sidebar.classList.toggle('collapsed');
        }
    }
  function triggerSolutionCoverUpload() {
      document.getElementById('solutionCoverUpload').click();
  }

    function showNotifications() {
        alert('通知功能开发中');
    }

    function logout() {
        if (confirm('确定要退出登录吗？')) {
            window.location.href = 'index.html';
        }
    }

    function showHelp() {
        alert('帮助文档开发中');
    }

    function showMessage(text, type = 'info') {
        const messageArea = document.getElementById('messageArea');
        if (!messageArea) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.innerHTML = `
            <i class="fas ${type === 'error' ? 'fa-exclamation-circle' :
                              type === 'success' ? 'fa-check-circle' :
                              'fa-info-circle'}"></i>
            <span>${text}</span>
            <button class="message-close" onclick="this.parentElement.remove()">&times;</button>
        `;

        messageArea.appendChild(messageDiv);

        // 自动移除
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    // ========== 初始化 ==========
    // 将函数暴露到全局
    window.showPage = showPage;
    window.toggleSidebar = toggleSidebar;
    window.openAddProductModal = openAddProductModal;
    window.closeProductModal = closeProductModal;
    window.openAddSolutionModal = openAddSolutionModal;
    window.closeSolutionModal = closeSolutionModal;
    window.showSystemInfo = showSystemInfo;
    window.closeSystemInfoModal = closeSystemInfoModal;
    window.updateIconPreview = updateIconPreview;
    window.toggleImageType = toggleImageType;
    window.triggerFileUpload = triggerFileUpload;
    window.handleFileSelect = handleFileSelect;
    window.addFeature = addFeature;
    window.removeFeature = removeFeature;
    window.updateCharCount = updateCharCount;
    window.saveProduct = saveProduct;
    window.showNotifications = showNotifications;
    window.logout = logout;
    window.showHelp = showHelp;
    window.triggerSolutionCoverUpload = triggerSolutionCoverUpload;

    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();