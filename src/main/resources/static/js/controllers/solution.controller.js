import { SolutionService } from '../services/solution.service.js';
import { ProductService } from '../services/product.service.js';
import { SolutionView } from '../views/solution.view.js';
import { ModalController } from './modal.controller.js';
import { MessageService } from '../services/message.service.js';

export class SolutionController {
    constructor() {
        this.solutionService = new SolutionService();
        this.productService = new ProductService();
        this.solutionView = new SolutionView();
        this.modalController = new ModalController();
        this.messageService = new MessageService();

        this.state = {
            currentPage: 1,
            pageSize: 10,
            searchQuery: '',
            totalSolutions: 0,
            totalPages: 1,
            solutions: [],
            products: []
        };

        this.bindEvents();
    }

    // 绑定事件
    bindEvents() {
        // 搜索框事件
        const searchInput = document.getElementById('solutionsSearch');
        if (searchInput) {
            searchInput.addEventListener('input', this.debounce(() => this.searchSolutions(), 500));
        }

        // 富文本编辑器事件
        this.bindEditorEvents();
    }

    // 绑定编辑器事件
    bindEditorEvents() {
        // 格式化按钮事件
        const formatButtons = document.querySelectorAll('.editor-format-btn');
        formatButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const command = btn.dataset.command;
                this.formatText(command);
            });
        });

        // 插入图片事件
        const insertImageBtn = document.getElementById('insertImageBtn');
        if (insertImageBtn) {
            insertImageBtn.addEventListener('click', () => this.openImageUploadModal());
        }

        // 插入链接事件
        const insertLinkBtn = document.getElementById('insertLinkBtn');
        if (insertLinkBtn) {
            insertLinkBtn.addEventListener('click', () => this.insertLink());
        }

        // 清除格式事件
        const clearFormatBtn = document.getElementById('clearFormatBtn');
        if (clearFormatBtn) {
            clearFormatBtn.addEventListener('click', () => this.clearFormatting());
        }
    }

    // 加载解决方案列表
    async loadSolutions() {
        try {
            this.solutionView.showLoading();

            const result = await this.solutionService.getSolutions(
                this.state.currentPage,
                this.state.pageSize,
                this.state.searchQuery
            );

            this.state.solutions = result.solutions;
            this.state.totalSolutions = result.totalSolutions;
            this.state.totalPages = result.totalPages;

            // 加载产品数据用于关联显示
            await this.loadProducts();

            this.solutionView.renderSolutions(this.state.solutions, {
                currentPage: this.state.currentPage,
                totalPages: this.state.totalPages,
                totalSolutions: this.state.totalSolutions,
                pageSize: this.state.pageSize
            });

        } catch (error) {
            console.error('加载解决方案失败:', error);
            this.solutionView.showError(error);
            this.messageService.error(`加载解决方案失败: ${error.message}`);
        } finally {
            this.solutionView.hideLoading();
        }
    }

    // 加载产品列表
    async loadProducts() {
        try {
            const result = await this.productService.getProducts(1, 100);
            this.state.products = result.products;
        } catch (error) {
            console.error('加载产品失败:', error);
            this.state.products = [];
        }
    }

    // 搜索解决方案
    async searchSolutions() {
        const searchInput = document.getElementById('solutionsSearch');
        if (searchInput) {
            this.state.searchQuery = searchInput.value.trim();
        }
        this.state.currentPage = 1;
        await this.loadSolutions();
    }

    // 分页操作
    goToPage(page) {
        this.state.currentPage = page;
        this.loadSolutions();
    }

    prevPage() {
        if (this.state.currentPage > 1) {
            this.state.currentPage--;
            this.loadSolutions();
        }
    }

    nextPage() {
        if (this.state.currentPage < this.state.totalPages) {
            this.state.currentPage++;
            this.loadSolutions();
        }
    }

    // 解决方案操作
    async addSolution() {
        await this.loadProducts();
        this.modalController.openSolutionModal('add', null, this.state.products);
    }

    async editSolution(id) {
        try {
            const solution = await this.solutionService.getSolution(id);
            await this.loadProducts();
            this.modalController.openSolutionModal('edit', solution, this.state.products);
        } catch (error) {
            console.error('获取解决方案失败:', error);
            this.messageService.error(`获取解决方案信息失败: ${error.message}`);
        }
    }

    async saveSolution(solutionData, id = null) {
        try {
            let result;
            if (id) {
                result = await this.solutionService.updateSolution(id, solutionData);
                this.messageService.success('解决方案更新成功！');
            } else {
                result = await this.solutionService.createSolution(solutionData);
                this.messageService.success('解决方案添加成功！');
            }

            this.modalController.closeSolutionModal();
            await this.loadSolutions();

            return result;
        } catch (error) {
            console.error('保存解决方案失败:', error);
            this.messageService.error(`保存失败: ${error.message}`);
            throw error;
        }
    }

    async deleteSolution(id) {
        if (!confirm('确定要删除这个解决方案吗？此操作不可撤销！')) {
            return;
        }

        try {
            await this.solutionService.deleteSolution(id);
            this.messageService.success('解决方案删除成功！');
            await this.loadSolutions();
        } catch (error) {
            console.error('删除解决方案失败:', error);
            this.messageService.error(`删除失败: ${error.message}`);
        }
    }

    // 预览解决方案
    previewSolution(id) {
        const solution = this.state.solutions.find(s => s.id === id);
        if (!solution) return;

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
                    <p><strong>创建时间：</strong>${new Date(solution.createdAt).toLocaleDateString()}</p>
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

    // 富文本编辑器功能
    formatText(command) {
        const editor = document.getElementById('solutionContent');
        if (editor) {
            editor.focus();
            document.execCommand(command, false, null);
            this.updateCharCount();
        }
    }

    insertHeading() {
        const editor = document.getElementById('solutionContent');
        if (!editor) return;

        editor.focus();
        const selection = document.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const heading = document.createElement('h2');
            heading.textContent = selection.toString() || '标题';
            range.deleteContents();
            range.insertNode(heading);
        }
        this.updateCharCount();
    }

    insertList(type) {
        const editor = document.getElementById('solutionContent');
        if (!editor) return;

        editor.focus();
        document.execCommand(type === 'ordered' ? 'insertOrderedList' : 'insertUnorderedList', false, null);
        this.updateCharCount();
    }

    insertLink() {
        const url = prompt('请输入链接URL:', 'https://');
        if (url) {
            const text = prompt('请输入链接文本:', url);
            if (text) {
                const editor = document.getElementById('solutionContent');
                if (editor) {
                    editor.focus();
                    const linkHtml = `<a href="${url}" target="_blank">${text}</a>`;
                    document.execCommand('insertHTML', false, linkHtml);
                    this.updateCharCount();
                }
            }
        }
    }

    openImageUploadModal() {
        this.modalController.openImageUploadModal();
    }

    closeImageUploadModal() {
        this.modalController.closeImageUploadModal();
    }

    insertImageToEditor() {
        const imageData = this.modalController.getCurrentImageData();
        const altText = document.getElementById('imageAltText')?.value || '解决方案图片';

        if (imageData) {
            const editor = document.getElementById('solutionContent');
            if (editor) {
                editor.focus();
                const imgHtml = `<img src="${imageData.url}" alt="${altText}" style="max-width: 100%; height: auto; margin: 10px 0;">`;
                document.execCommand('insertHTML', false, imgHtml);
                this.updateCharCount();
                this.closeImageUploadModal();
            }
        } else {
            this.messageService.warning('请先选择图片');
        }
    }

    clearFormatting() {
        const editor = document.getElementById('solutionContent');
        if (editor) {
            editor.focus();
            document.execCommand('removeFormat', false, null);
            document.execCommand('unlink', false, null);
            this.updateCharCount();
        }
    }

    updateCharCount() {
        const editor = document.getElementById('solutionContent');
        if (editor) {
            const text = editor.innerText || '';
            const charCount = text.length;
            document.getElementById('contentCharCount').textContent = charCount;
        }
    }



    handleCoverImageSelect(event) {
        this.modalController.handleFileSelect(event, 'solution');
    }

    removeCoverImage() {
        this.modalController.removeCoverImage();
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