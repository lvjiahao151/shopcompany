import { formatDate } from '../utils/formatter.js';
import { safeSetHtml, toggleElement } from '../utils/dom.js';
import { Product } from '../models/product.model.js';

export class ProductView {
    constructor() {
        this.elements = {
            productsList: document.getElementById('productsList'),
            loadingState: document.getElementById('loadingState'),
            pagination: document.getElementById('pagination'),
            pageInfo: document.getElementById('pageInfo'),
            searchInput: document.getElementById('searchInput')
        };
    }

    // 渲染产品列表
    renderProducts(products, paginationInfo) {
        if (!this.elements.productsList) return;

        if (products.length === 0) {
            this.renderEmptyState();
            return;
        }

        let html = '';
        products.forEach(product => {
            html += this.renderProductRow(product);
        });

        this.elements.productsList.innerHTML = html;
        this.updatePagination(paginationInfo);
    }

    // 渲染产品行
    renderProductRow(product) {
        const iconHtml = this.getIconHtml(product);
        const createdAt = formatDate(product.createdAt);
        const description = product.description || '';
        const featuresCount = product.features ? product.features.length : 0;

        return `
            <tr class="product-row" data-id="${product.id}">
                <td>${product.id || 'N/A'}</td>
                <td>
                    <div class="product-icon-cell">
                        ${iconHtml}
                    </div>
                </td>
                <td>
                    <strong>${product.title || '未命名产品'}</strong>
                    <small style="display: block; color: #666; margin-top: 2px;">
                        ${description.substring(0, 30)}${description.length > 30 ? '...' : ''}
                    </small>
                </td>
                <td>${description.substring(0, 50)}${description.length > 50 ? '...' : ''}</td>
                <td>${featuresCount}</td>
                <td>${createdAt}</td>
                <td>
                    <span class="status-badge ${product.status === 'active' ? 'active' : 'inactive'}">
                        ${product.status === 'active' ? '活跃' : '禁用'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-warning btn-sm" onclick="window.ProductController.editProduct(${product.id})">
                            <i class="fas fa-edit"></i> 编辑
                        </button>
                        <button class="btn btn-danger btn-sm" onclick="window.ProductController.deleteProduct(${product.id})">
                            <i class="fas fa-trash"></i> 删除
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // 获取图标HTML
    getIconHtml(product) {
        if (product.imageType === 'url' || product.imageType === 'upload') {
            const imageUrl = this.buildImageUrl(product.imageUrl, product.imageType);
            if (imageUrl) {
                return `
                    <img src="${imageUrl}" alt="${product.title}"
                         style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;"
                         onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"40\"><rect width=\"40\" height=\"40\" fill=\"%23f0f0f0\"/><text x=\"20\" y=\"22\" font-family=\"Arial\" font-size=\"12\" text-anchor=\"middle\" fill=\"%23999\">图片</text></svg>'">
                `;
            }
        }

        return `<i class="fas ${product.icon || 'fa-image'}" style="font-size: 20px;"></i>`;
    }

    // 构建图片URL
    buildImageUrl(imageUrl, imageType) {
        if (!imageUrl) return null;

        if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
            return imageUrl;
        }

        // 这里可以根据需要处理相对路径
        return imageUrl;
    }

    // 渲染空状态
    renderEmptyState(searchQuery = '') {
        const message = searchQuery ? '没有找到匹配的产品' : '暂无产品数据';
        const description = searchQuery ? '请尝试其他搜索关键词' : '点击"添加新产品"按钮开始管理产品';

        safeSetHtml('productsList', `
            <tr>
                <td colspan="8">
                    <div class="empty-state">
                        <i class="fas fa-box-open"></i>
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

        const { currentPage, totalPages, totalProducts, pageSize } = paginationInfo;

        if (totalProducts === 0) {
            this.elements.pagination.style.display = 'none';
            return;
        }

        this.elements.pagination.style.display = 'flex';
        this.updatePaginationInfo(currentPage, totalPages, totalProducts, pageSize);
        this.updatePageNumbers(currentPage, totalPages);
        this.updatePaginationButtons(currentPage, totalPages);
    }

    // 更新分页信息
    updatePaginationInfo(currentPage, totalPages, totalProducts, pageSize) {
        const startIndex = (currentPage - 1) * pageSize + 1;
        const endIndex = Math.min(currentPage * pageSize, totalProducts);

        safeSetHtml('pageInfo', `第 ${currentPage} 页，共 ${totalPages} 页`);
        safeSetHtml('startItem', startIndex);
        safeSetHtml('endItem', endIndex);
        safeSetHtml('totalItems', totalProducts);
    }

    // 更新页码按钮
    updatePageNumbers(currentPage, totalPages) {
        const pageNumbersElement = document.getElementById('pageNumbers');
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
                        onclick="window.ProductController.goToPage(${i})">
                    ${i}
                </button>
            `;
        }

        pageNumbersElement.innerHTML = html;
    }

    // 更新翻页按钮状态
    updatePaginationButtons(currentPage, totalPages) {
        const prevButton = document.querySelector('.btn-prev');
        const nextButton = document.querySelector('.btn-next');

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
        safeSetHtml('productsList', `
            <tr>
                <td colspan="8">
                    <div class="empty-state">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h3>加载失败</h3>
                        <p>无法加载产品列表: ${error.message}</p>
                        <button class="btn btn-warning mt-20" onclick="window.ProductController.loadProducts()">
                            <i class="fas fa-redo"></i> 重新加载
                        </button>
                    </div>
                </td>
            </tr>
        `);
    }
}