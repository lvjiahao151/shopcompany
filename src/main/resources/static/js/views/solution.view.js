import { formatDate } from '../utils/formatter.js';
import { safeSetHtml, safeSetText, toggleElement } from '../utils/dom.js';

export class SolutionView {
    constructor() {
        this.elements = {
            solutionsList: document.getElementById('solutionsList'),
            loadingState: document.getElementById('solutionsLoading'),
            pagination: document.getElementById('solutionsPagination'),
            pageInfo: document.getElementById('solutionsPageInfo'),
            searchInput: document.getElementById('solutionsSearch')
        };
    }

    // 渲染解决方案列表
    renderSolutions(solutions, paginationInfo) {
        if (!this.elements.solutionsList) return;

        if (solutions.length === 0) {
            this.renderEmptyState();
            return;
        }

        let html = '';
        solutions.forEach(solution => {
            html += this.renderSolutionRow(solution);
        });

        this.elements.solutionsList.innerHTML = html;
        this.updatePagination(paginationInfo);
    }

    // 渲染解决方案行
    renderSolutionRow(solution) {
        const createdAt = formatDate(solution.createdAt);
        const statusClass = solution.status ? 'status-active' : 'status-inactive';
        const statusText = solution.status ? '启用' : '禁用';

        return `
            <tr class="solution-row" data-id="${solution.id}">
                <td>${solution.id || 'N/A'}</td>
                <td>
                    <div class="solution-title">${solution.title || '未命名解决方案'}</div>
                    <div class="text-muted small">${solution.summary ? solution.summary.substring(0, 30) + '...' : '暂无描述'}</div>
                </td>
                <td>${solution.productName || '未关联'}</td>
                <td>${solution.order || 0}</td>
                <td>${createdAt}</td>
                <td>
                    <span class="status-badge ${statusClass}">${statusText}</span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm" onclick="window.SolutionController.editSolution(${solution.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-info btn-sm" onclick="window.SolutionController.previewSolution(${solution.id})">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="window.SolutionController.deleteSolution(${solution.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // 渲染空状态
    renderEmptyState(searchQuery = '') {
        const message = searchQuery ? '没有找到匹配的解决方案' : '暂无解决方案数据';
        const description = searchQuery ? '请尝试其他搜索关键词' : '点击"添加解决方案"按钮开始';

        safeSetHtml('solutionsList', `
            <tr>
                <td colspan="7" class="text-center">
                    <div class="empty-state">
                        <i class="fas fa-file-alt"></i>
                        <h3>${message}</h3>
                        <p>${description}</p>
                    </div>
                </td>
            </tr>
        `);

        if (this.elements.pagination) {
            this.elements.pagination.style.display = 'none';
        }
    }

    // 更新分页
    updatePagination(paginationInfo) {
        if (!this.elements.pagination || !paginationInfo) return;

        const { currentPage, totalPages, totalSolutions, pageSize } = paginationInfo;

        if (totalSolutions === 0) {
            this.elements.pagination.style.display = 'none';
            return;
        }

        this.elements.pagination.style.display = 'flex';
        this.updatePaginationInfo(currentPage, totalPages, totalSolutions, pageSize);
        this.updatePageNumbers(currentPage, totalPages);
        this.updatePaginationButtons(currentPage, totalPages);
    }

    // 更新分页信息
    updatePaginationInfo(currentPage, totalPages, totalSolutions, pageSize) {
        const startIndex = (currentPage - 1) * pageSize + 1;
        const endIndex = Math.min(currentPage * pageSize, totalSolutions);

        safeSetHtml('solutionsPageInfo', `第 ${currentPage} 页，共 ${totalPages} 页`);
        safeSetHtml('solutionsStartItem', startIndex);
        safeSetHtml('solutionsEndItem', endIndex);
        safeSetHtml('solutionsTotalItems', totalSolutions);
    }

    // 更新页码按钮
    updatePageNumbers(currentPage, totalPages) {
        const pageNumbersElement = document.getElementById('solutionsPageNumbers');
        if (!pageNumbersElement) return;

        let html = '';
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `
                <button class="page-number ${i === currentPage ? 'active' : ''}"
                        onclick="window.SolutionController.goToPage(${i})">
                    ${i}
                </button>
            `;
        }

        pageNumbersElement.innerHTML = html;
    }

    // 更新翻页按钮状态
    updatePaginationButtons(currentPage, totalPages) {
        const prevButton = document.querySelector('.solutions-btn-prev');
        const nextButton = document.querySelector('.solutions-btn-next');

        if (prevButton) {
            prevButton.disabled = currentPage === 1;
            prevButton.classList.toggle('disabled', currentPage === 1);
        }

        if (nextButton) {
            nextButton.disabled = currentPage === totalPages;
            nextButton.classList.toggle('disabled', currentPage === totalPages);
        }
    }

    // 显示加载状态
    showLoading() {
        if (this.elements.loadingState) {
            this.elements.loadingState.style.display = 'table-row';
        }
    }

    // 隐藏加载状态
    hideLoading() {
        if (this.elements.loadingState) {
            this.elements.loadingState.style.display = 'none';
        }
    }

    // 显示错误状态
    showError(error) {
        safeSetHtml('solutionsList', `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h3>加载失败</h3>
                        <p>无法加载解决方案列表: ${error.message}</p>
                        <button class="btn btn-warning mt-20" onclick="window.SolutionController.loadSolutions()">
                            <i class="fas fa-redo"></i> 重新加载
                        </button>
                    </div>
                </td>
            </tr>
        `);
    }

    // 渲染解决方案模态框中的产品选项
    renderProductOptions(products, selectedProductId = null) {
        const selectElement = document.getElementById('solutionProduct');
        if (!selectElement) return;

        let options = '<option value="">选择关联产品</option>';
        products.forEach(product => {
            const selected = product.id == selectedProductId ? 'selected' : '';
            options += `<option value="${product.id}" ${selected}>${product.title}</option>`;
        });

        selectElement.innerHTML = options;
    }

    // 更新模态框中的字符计数
    updateModalCharCount() {
        const editor = document.getElementById('solutionContent');
        const countElement = document.getElementById('contentCharCount');

        if (editor && countElement) {
            const text = editor.innerText || '';
            countElement.textContent = text.length;
        }
    }

    // 显示图片预览
    showImagePreview(imageUrl, previewElementId) {
        const previewElement = document.getElementById(previewElementId);
        if (previewElement) {
            previewElement.innerHTML = imageUrl ?
                `<img src="${imageUrl}" alt="预览图片" style="max-width: 100%; max-height: 100%; object-fit: contain;">` :
                '<i class="fas fa-image"></i>';
        }
    }
}