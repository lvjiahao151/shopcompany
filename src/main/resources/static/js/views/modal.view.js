import { safeSetHtml, safeSetText, toggleElement } from '../utils/dom.js';
import { formatFileSize } from '../utils/formatter.js';

export class ModalView {
    constructor() {
        this.elements = {
            productModal: document.getElementById('productModal'),
            solutionModal: document.getElementById('solutionModal'),
            systemInfoModal: document.getElementById('systemInfoModal'),
            productForm: document.getElementById('productForm'),
            solutionForm: document.getElementById('solutionForm')
        };
    }
     openSolutionModal(mode = 'add', solution = null, products = []) {
            this.setModalTitle('solutionModalTitle', mode === 'add' ? '添加解决方案' : '编辑解决方案');

            if (mode === 'edit' && solution) {
                this.fillSolutionForm(solution);
            } else {
                this.resetSolutionForm();
            }

            // 渲染产品选项
            this.renderProductOptions(products, solution?.productId);

            // 更新字符计数
            this.updateCharCount('solutionContent', 'contentCharCount');

            // 显示模态框
            this.toggleElement('solutionModal', true);
        }

        // 填充解决方案表单
        fillSolutionForm(solution) {
            document.getElementById('solutionId').value = solution.id;
            document.getElementById('solutionTitle').value = solution.title || '';
            document.getElementById('solutionOrder').value = solution.order || 0;
            document.getElementById('solutionStatus').value = solution.status || 1;
            document.getElementById('solutionSummary').value = solution.summary || '';
            document.getElementById('solutionContent').innerHTML = solution.content || '<p>请输入解决方案详细内容...</p>';

            // 封面图片预览
            if (solution.coverImage) {
                this.showImagePreview(solution.coverImage, 'solutionCoverPreview');
            } else {
                this.resetCoverImage();
            }
        }

        // 重置解决方案表单
        resetSolutionForm() {
            if (this.elements.solutionForm) {
                this.elements.solutionForm.reset();
            }

            document.getElementById('solutionId').value = '';
            document.getElementById('solutionContent').innerHTML = '<p>请输入解决方案详细内容...</p>';

            this.resetCoverImage();
        }

        // 重置封面图片
        resetCoverImage() {
            const coverPreview = document.getElementById('solutionCoverPreview');
            if (coverPreview) {
                coverPreview.innerHTML = '<i class="fas fa-image"></i>';
            }

            const removeBtn = coverPreview?.parentNode.querySelector('button');
            if (removeBtn) {
                removeBtn.style.display = 'none';
            }

            const fileInput = document.getElementById('solutionCoverUpload');
            if (fileInput) {
                fileInput.value = '';
            }
        }

        // 渲染产品选项
        renderProductOptions(products, selectedProductId = null) {
            const selectElement = document.getElementById('solutionProduct');
            if (!selectElement || !Array.isArray(products)) return;

            let options = '<option value="">选择关联产品</option>';
            products.forEach(product => {
                const selected = product.id == selectedProductId ? 'selected' : '';
                options += `<option value="${product.id}" ${selected}>${product.title}</option>`;
            });

            selectElement.innerHTML = options;
        }

        // 显示图片上传模态框
        openImageUploadModal() {
            this.toggleElement('imageUploadModal', true);
        }

        // 关闭图片上传模态框
        closeImageUploadModal() {
            this.toggleElement('imageUploadModal', false);
            this.resetImageUpload();
        }

        // 重置图片上传
        resetImageUpload() {
            const previewContainer = document.getElementById('contentImagePreviewContainer');
            const fileInput = document.getElementById('contentImageUpload');
            const altTextInput = document.getElementById('imageAltText');

            if (previewContainer) previewContainer.style.display = 'none';
            if (fileInput) fileInput.value = '';
            if (altTextInput) altTextInput.value = '';

            this.currentImageData = null;
        }

        // 获取当前图片数据
        getCurrentImageData() {
            return this.currentImageData;
        }

        // 移除封面图片
        removeCoverImage() {
            this.resetCoverImage();
        }

    // 产品模态框
    showProductModal(mode = 'add', product = null) {
        this.setModalTitle('modalTitle', mode === 'add' ? '添加新产品' : '编辑产品');

        if (mode === 'edit' && product) {
            this.fillProductForm(product);
        } else {
            this.resetProductForm();
        }

        this.toggleElement('productModal', true);
    }

    fillProductForm(product) {
        document.getElementById('productId').value = product.id;
        document.getElementById('productTitle').value = product.title || '';
        document.getElementById('productIcon').value = product.icon || 'fa-thermometer-half';
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productImageUrl').value = product.imageUrl || '';

        // 设置图片类型
        const imageType = product.imageType || 'icon';
        const radio = document.querySelector(`input[name="imageType"][value="${imageType}"]`);
        if (radio) {
            radio.checked = true;
        }

        this.toggleImageType();
        this.updateIconPreview();
        this.updateUrlPreview();

        // 填充特性
        const featuresContainer = document.getElementById('featuresContainer');
        featuresContainer.innerHTML = '';
        if (product.features && product.features.length > 0) {
            product.features.forEach(feature => {
                this.addFeature(feature);
            });
        } else {
            this.addFeature();
        }
    }

    resetProductForm() {
        if (this.elements.productForm) {
            this.elements.productForm.reset();
        }

        document.getElementById('productId').value = '';
        document.getElementById('productIcon').value = 'fa-thermometer-half';

        const featuresContainer = document.getElementById('featuresContainer');
        featuresContainer.innerHTML = `
            <div class="feature-item">
                <input type="text" class="form-control feature-input"
                       placeholder="例如：测量范围：-50°C 到 300°C" maxlength="200">
                <button type="button" class="btn btn-danger btn-sm"
                        onclick="window.ModalController.removeFeature(this)">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        const iconRadio = document.querySelector('input[name="imageType"][value="icon"]');
        if (iconRadio) {
            iconRadio.checked = true;
        }

        this.toggleImageType();
        this.resetUploadProgress();
    }

    // 解决方案模态框
    showSolutionModal(mode = 'add', solution = null) {
        this.setModalTitle('solutionModalTitle', mode === 'add' ? '添加解决方案' : '编辑解决方案');

        if (mode === 'edit' && solution) {
            this.fillSolutionForm(solution);
        } else {
            this.resetSolutionForm();
        }

        this.toggleElement('solutionModal', true);
    }

    fillSolutionForm(solution) {
        document.getElementById('solutionId').value = solution.id;
        document.getElementById('solutionTitle').value = solution.title || '';
        document.getElementById('solutionProduct').value = solution.productId || '';
        document.getElementById('solutionOrder').value = solution.order || 0;
        document.getElementById('solutionStatus').value = solution.status || 1;
        document.getElementById('solutionSummary').value = solution.summary || '';
        document.getElementById('solutionContent').innerHTML = solution.content || '<p>请输入解决方案详细内容...</p>';

        // 封面图片预览
        const coverPreview = document.getElementById('solutionCoverPreview');
        if (solution.coverImage) {
            coverPreview.innerHTML = `<img src="${solution.coverImage}" alt="封面图片">`;
            document.querySelector('#solutionCoverPreview').parentNode.querySelector('button').style.display = 'block';
        } else {
            coverPreview.innerHTML = '<i class="fas fa-image"></i>';
            document.querySelector('#solutionCoverPreview').parentNode.querySelector('button').style.display = 'none';
        }
    }

    resetSolutionForm() {
        if (this.elements.solutionForm) {
            this.elements.solutionForm.reset();
        }

        document.getElementById('solutionId').value = '';
        document.getElementById('solutionContent').innerHTML = '<p>请输入解决方案详细内容...</p>';

        const coverPreview = document.getElementById('solutionCoverPreview');
        coverPreview.innerHTML = '<i class="fas fa-image"></i>';
        document.querySelector('#solutionCoverPreview').parentNode.querySelector('button').style.display = 'none';
    }

    // 通用方法
    setModalTitle(elementId, title) {
        safeSetText(elementId, title);
    }

    toggleElement(elementId, show) {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.display = show ? 'block' : 'none';
        }
    }

    closeModal(elementId) {
        this.toggleElement(elementId, false);
    }

    // 图片类型切换
    toggleImageType() {
        const imageTypeRadio = document.querySelector('input[name="imageType"]:checked');
        if (!imageTypeRadio) return;

        const imageType = imageTypeRadio.value;
        ['iconTypeContent', 'urlTypeContent', 'uploadTypeContent'].forEach(id => {
            this.toggleElement(id, false);
        });

        this.toggleElement(`${imageType}TypeContent`, true);

        if (imageType === 'icon') {
            this.updateIconPreview();
        } else if (imageType === 'url') {
            this.updateUrlPreview();
        } else if (document.getElementById('uploadPreview')) {
            document.getElementById('uploadPreview').innerHTML = '<i class="fas fa-cloud-upload-alt"></i>';
        }
    }

    updateIconPreview() {
        const icon = document.getElementById('productIcon')?.value;
        const preview = document.getElementById('iconPreview');
        if (preview && icon) {
            preview.innerHTML = `<i class="fas ${icon}"></i>`;
        }
    }

    updateUrlPreview() {
        const url = document.getElementById('productImageUrl')?.value;
        const preview = document.getElementById('urlPreview');
        if (preview) {
            if (url) {
                preview.innerHTML = `
                    <img src="${url}" alt="图片预览"
                         onerror="this.onerror=null; this.parentElement.innerHTML='<i class=\'fas fa-image\'></i>'">
                `;
            } else {
                preview.innerHTML = '<i class="fas fa-image"></i>';
            }
        }
    }

    // 文件上传处理
    handleFileSelect(event, type = 'product') {
        const file = event.target.files[0];
        if (!file) return;

        if (!this.validateImageFile(file)) {
            event.target.value = '';
            return;
        }

        if (type === 'product') {
            this.showFileInfo(file, 'fileName', 'fileSize');
            this.showUploadProgress();
            this.previewUploadedFile(file, 'uploadPreview');
        } else if (type === 'solution') {
            this.previewUploadedFile(file, 'solutionCoverPreview');
            document.querySelector('#solutionCoverPreview').parentNode.querySelector('button').style.display = 'block';
        }
    }

    validateImageFile(file) {
        if (file.size > 10 * 1024 * 1024) {
            this.showMessage('文件大小不能超过10MB', 'error');
            return false;
        }

        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type.toLowerCase())) {
            this.showMessage('只支持 JPG, PNG, GIF, WEBP 格式的图片', 'error');
            return false;
        }

        return true;
    }

    showFileInfo(file, nameElementId, sizeElementId) {
        safeSetText(nameElementId, file.name);
        safeSetText(sizeElementId, formatFileSize(file.size));
    }

    showUploadProgress() {
        const progressElement = document.getElementById('uploadProgress');
        if (progressElement) {
            progressElement.style.display = 'block';
        }
    }

    previewUploadedFile(file, previewElementId) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById(previewElementId);
            if (preview) {
                preview.innerHTML = `<img src="${e.target.result}" alt="上传预览">`;
            }
        };
        reader.readAsDataURL(file);
    }

    resetUploadProgress() {
        this.toggleElement('uploadProgress', false);

        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        if (progressFill) progressFill.style.width = '0%';
        if (progressText) progressText.textContent = '0%';

        safeSetText('fileName', '');
        safeSetText('fileSize', '');

        const fileInput = document.getElementById('productImageUpload');
        if (fileInput) fileInput.value = '';
    }

    // 特性管理
    addFeature(value = '') {
        const container = document.getElementById('featuresContainer');
        if (!container) return;

        const div = document.createElement('div');
        div.className = 'feature-item';
        div.innerHTML = `
            <input type="text" class="form-control feature-input"
                   value="${value}" placeholder="例如：测量范围：-50°C 到 300°C"
                   maxlength="200">
            <button type="button" class="btn btn-danger btn-sm"
                    onclick="window.ModalController.removeFeature(this)">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(div);
    }

    removeFeature(button) {
        const container = document.getElementById('featuresContainer');
        if (container && container.children.length > 1) {
            button.parentElement.remove();
        }
    }

    // 更新字符计数
    updateCharCount(textareaId, countElementId) {
        const textarea = document.getElementById(textareaId);
        const countElement = document.getElementById(countElementId);

        if (textarea && countElement) {
            const charCount = textarea.value.length;
            countElement.textContent = charCount;
        }
    }

    // 按钮状态管理
    setButtonLoading(buttonId, isLoading) {
        const button = document.getElementById(buttonId);
        if (!button) return;

        const text = button.querySelector('.btn-text');
        const loading = button.querySelector('.btn-loading');

        button.disabled = isLoading;

        if (text) {
            text.style.display = isLoading ? 'none' : 'inline';
        }

        if (loading) {
            loading.style.display = isLoading ? 'inline-block' : 'none';
        }
    }

    // 显示消息
    showMessage(text, type = 'info') {
        // 这里可以集成消息系统
        console.log(`${type}: ${text}`);
    }
}