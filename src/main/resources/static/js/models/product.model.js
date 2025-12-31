export class Product {
    constructor(data = {}) {
        this.id = data.id || null;
        this.title = data.title || '';
        this.description = data.description || '';
        this.icon = data.icon || 'fa-thermometer-half';
        this.imageType = data.imageType || 'icon';
        this.imageUrl = data.imageUrl || '';
        this.features = data.features || [];
        this.status = data.status || 'active';
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    // 验证产品数据
    validate() {
        const errors = [];

        if (!this.title.trim()) {
            errors.push('产品名称不能为空');
        }

        if (!this.description.trim()) {
            errors.push('产品描述不能为空');
        }

        if (this.description.length < 10) {
            errors.push('产品描述至少需要10个字符');
        }

        if (this.imageType === 'url' && this.imageUrl) {
            try {
                new URL(this.imageUrl);
            } catch {
                errors.push('图片URL格式不正确');
            }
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
            description: this.description.trim(),
            icon: this.icon,
            imageType: this.imageType,
            imageUrl: this.imageUrl,
            features: this.features.filter(f => f.trim()),
            status: this.status
        };
    }

    // 从API数据创建实例
    static fromApiData(data) {
        return new Product({
            id: data.id,
            title: data.title,
            description: data.description,
            icon: data.icon,
            imageType: data.imageType,
            imageUrl: data.imageUrl,
            features: data.features || [],
            status: data.status || 'active',
            createdAt: data.createdAt,
            updatedAt: data.updatedAt
        });
    }
}