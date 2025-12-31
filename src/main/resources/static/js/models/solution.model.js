export class Solution {
    constructor(data = {}) {
        this.id = data.id || null;
        this.title = data.title || '';
        this.productId = data.productId || null;
        this.productName = data.productName || '';
        this.order = data.order || 0;
        this.status = data.status || 1;
        this.summary = data.summary || '';
        this.coverImage = data.coverImage || '';
        this.content = data.content || '';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    // 验证解决方案数据
    validate() {
        const errors = [];

        if (!this.title.trim()) {
            errors.push('解决方案标题不能为空');
        }

        if (!this.content.trim() || this.content === '<p>请输入解决方案详细内容...</p>') {
            errors.push('解决方案内容不能为空');
        }

        if (this.content.trim().length < 20) {
            errors.push('解决方案内容至少需要20个字符');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    // 转换为API数据格式
    toApiData() {
        return {
            title: this.title.trim(),
            productId: this.productId,
            order: this.order,
            status: this.status,
            summary: this.summary.trim(),
            coverImage: this.coverImage,
            content: this.content
        };
    }

    // 从API数据创建实例
    static fromApiData(data) {
        return new Solution({
            id: data.id,
            title: data.title,
            productId: data.productId,
            productName: data.productName,
            order: data.order,
            status: data.status,
            summary: data.summary,
            coverImage: data.coverImage,
            content: data.content,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt
        });
    }
}