import { ModalView } from '../views/modal.view.js';
import { ProductController } from './product.controller.js';
import { SolutionController } from './solution.controller.js';
import { ApiService } from '../services/api.js';

export class ModalController {
    constructor() {
        this.modalView = new ModalView();
        this.productController = new ProductController();
        this.solutionController = new SolutionController();

        this.currentEditId = null;
        this.bindEvents();
    }

    bindEvents() {
        // ESC键关闭模态框
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });

        // 点击模态框外部关闭
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeModal(e.target.id);
            }
        });
    }

    // 产品模态框操作
    openProductModal(mode = 'add', product = null) {
        this.currentEditId = mode === 'edit' ? product.id : null;
        this.modalView.showProductModal(mode, product);
    }

    closeProductModal() {
        this.modalView.closeModal('productModal');
        this.currentEditId = null;
        this.modalView.resetUploadProgress();
    }

    // 解决方案模态框操作
    openSolutionModal(mode = 'add', solution = null) {
        this.modalView.showSolutionModal(mode, solution);
    }

    closeSolutionModal() {
        this.modalView.closeModal('solutionModal');
    }

    // 系统信息模态框
    openSystemInfoModal() {
        this.modalView.toggleElement('systemInfoModal', true);
    }

    closeSystemInfoModal() {
        this.modalView.closeModal('systemInfoModal');
    }

    // 通用操作
    closeAllModals() {
        this.closeProductModal();
        this.closeSolutionModal();
        this.closeSystemInfoModal();
    }

    closeModal(modalId) {
        this.modalView.closeModal(modalId);
    }

    // 产品相关操作
    toggleImageType() {
        this.modalView.toggleImageType();
    }

    updateIconPreview() {
        this.modalView.updateIconPreview();
    }

    updateUrlPreview() {
        this.modalView.updateUrlPreview();
    }

    previewUrlImage() {
        this.modalView.updateUrlPreview();
    }

    triggerFileUpload() {
        document.getElementById('productImageUpload')?.click();
    }

    handleFileSelect(event) {
        this.modalView.handleFileSelect(event, 'product');
    }

    addFeature(value = '') {
        this.modalView.addFeature(value);
    }

    removeFeature(button) {
        this.modalView.removeFeature(button);
    }

    updateCharCount() {
        this.modalView.updateCharCount('productDescription', 'charCount');
    }

    // 保存产品
    async saveProduct() {
        // 验证表单
        const title = document.getElementById('productTitle')?.value.trim();
        const description = document.getElementById('productDescription')?.value.trim();

        if (!title) {
            this.showMessage('请输入产品名称', 'error');
            document.getElementById('productTitle')?.focus();
            return;
        }

        if (!description) {
            this.showMessage('请输入产品描述', 'error');
            document.getElementById('productDescription')?.focus();
            return;
        }

        try {
            // 设置按钮加载状态
            this.modalView.setButtonLoading('saveProductBtn', true);

            // 收集表单数据
            const imageTypeRadio = document.querySelector('input[name="imageType"]:checked');
            const imageType = imageTypeRadio ? imageTypeRadio.value : 'icon';

            let productData = {
                title,
                icon: document.getElementById('productIcon')?.value || 'fa-thermometer-half',
                description,
                imageType,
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
            if (imageType === 'url') {
                const url = document.getElementById('productImageUrl')?.value.trim();
                if (url) {
                    productData.imageUrl = url;
                }
            } else if (imageType === 'upload') {
                const fileInput = document.getElementById('productImageUpload');
                const file = fileInput?.files[0];

                if (file) {
                    try {
                        this.modalView.showUploadProgress();

                        const result = await ApiService.uploadFile(file, (progress) => {
                            const progressFill = document.getElementById('progressFill');
                            const progressText = document.getElementById('progressText');

                            if (progressFill) {
                                progressFill.style.width = `${progress}%`;
                            }
                            if (progressText) {
                                progressText.textContent = `${progress}%`;
                            }
                        });

                        productData.imageUrl = result.url;
                    } catch (uploadError) {
                        this.showMessage(`图片上传失败: ${uploadError.message}`, 'error');
                        return;
                    }
                }
            }

            // 保存产品 - 使用request.js发送请求
            let response;
            if (this.currentEditId) {
                // 编辑产品
                response = await window.axios.put(`/api/products/${this.currentEditId}`, productData);
            } else {
                // 新增产品
                response = await window.axios.post('/api/products', productData);
            }

            if (response && response.data && response.data.success) {
                this.showMessage(this.currentEditId ? '产品更新成功' : '产品添加成功', 'success');
                // 关闭模态框并刷新产品列表
                this.closeProductModal();
                // 通知产品控制器刷新数据
                await this.productController.loadProducts();
            } else {
                throw new Error(response.data.message || '保存产品失败');
            }
        } catch (error) {
            console.error('保存产品失败:', error);
            this.showMessage(`保存失败: ${error.message}`, 'error');
        } finally {
            this.modalView.setButtonLoading('saveProductBtn', false);
            this.modalView.toggleElement('uploadProgress', false);
        }
    }

     openSolutionModal(mode = 'add', solution = null, products = []) {
            this.modalView.openSolutionModal(mode, solution, products);
        }
         async saveSolution() {
                // 验证表单
                const title = document.getElementById('solutionTitle')?.value.trim();
                const content = document.getElementById('solutionContent')?.innerHTML;

                if (!title) {
                    this.showMessage('请输入解决方案标题', 'error');
                    document.getElementById('solutionTitle')?.focus();
                    return;
                }

                if (!content || content === '<p>请输入解决方案详细内容...</p>' || content.trim().length < 20) {
                    this.showMessage('请填写解决方案详细内容（至少20个字符）', 'error');
                    document.getElementById('solutionContent')?.focus();
                    return;
                }

                try {
                    // 设置按钮加载状态
                    this.modalView.setButtonLoading('saveSolutionBtn', true);

                    // 收集表单数据
                    const solutionData = {
                        title,
                        productId: document.getElementById('solutionProduct')?.value || null,
                        order: parseInt(document.getElementById('solutionOrder')?.value) || 0,
                        status: parseInt(document.getElementById('solutionStatus')?.value) || 1,
                        summary: document.getElementById('solutionSummary')?.value.trim() || '',
                        content: content
                    };

                    // 处理封面图片
                    const fileInput = document.getElementById('solutionCoverUpload');
                    const file = fileInput?.files[0];

                    if (file) {
                        try {
                            const result = await ApiService.uploadFile(file, (progress) => {
                                console.log(`上传进度: ${progress}%`);
                            });
                            solutionData.coverImage = result.url;
                        } catch (uploadError) {
                            this.showMessage(`封面图片上传失败: ${uploadError.message}`, 'error');
                            return;
                        }
                    }

                    // 保存解决方案
                    const id = document.getElementById('solutionId')?.value;
                    await this.solutionController.saveSolution(solutionData, id);

                } catch (error) {
                    console.error('保存解决方案失败:', error);
                    this.showMessage(`保存失败: ${error.message}`, 'error');
                } finally {
                    this.modalView.setButtonLoading('saveSolutionBtn', false);
                }
            }

            // 获取当前图片数据
            getCurrentImageData() {
                return this.modalView.getCurrentImageData();
            }



    // 显示消息
    showMessage(text, type = 'info') {
        // 这里可以集成消息系统
        console.log(`${type}: ${text}`);
        alert(`${type}: ${text}`);
    }
}