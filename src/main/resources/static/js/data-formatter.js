/**
 * 数据格式化工具 - 简化版
 */
class DataFormatter {
    constructor() {
        // 图标映射表
        this.iconMapping = {
            'temperature': 'fas fa-thermometer-half',
            'humidity': 'fas fa-tint',
            'pressure': 'fas fa-tachometer-alt',
            'interface': 'fas fa-plug',
            'security': 'fas fa-shield-alt',
            'signal': 'fas fa-wave-square',
            'default': 'fas fa-microchip'
        };
    }

    /**
     * 格式化产品数据 - 主方法
     */
    formatProductData(backendData) {
        try {
            // 提取数据
            const data = this.extractData(backendData);

            // 转换为统一格式
            const categories = this.transformToCategories(data);

            return {
                success: true,
                message: "产品数据获取成功",
                data: { categories }
            };
        } catch (error) {
            console.error('格式化数据失败:', error);
            return {
                success: false,
                message: "数据格式化失败",
                data: { categories: [] }
            };
        }
    }

    /**
     * 从各种响应格式中提取数据
     */
    extractData(response) {
        if (!response) return [];

        // API响应格式
        if (response.success === false || response.status !== 200) {
            throw new Error(response.message || 'API请求失败');
        }

        // 提取数据部分
        const data = response.data || response.result || response;

        // 如果是数组，直接返回
        if (Array.isArray(data)) return data;

        // 如果是对象，尝试提取数组
        if (typeof data === 'object') {
            return data.products || data.categories || data.items ||
                data.list || Object.values(data) || [];
        }

        return [];
    }

    /**
     * 转换为统一格式
     */
    transformToCategories(dataArray) {
        return dataArray.map((item, index) => ({
            id: item.id || item._id || index + 1,
            name: item.name || item.title || '未命名产品',
            description: item.description || item.desc || '',
            image: this.getImageUrl(item.image || item.img),
            icon: this.getIconClass(item.icon || item.type),
            docs: item.docs || item.document || '产品数据手册.pdf',
            driver: item.driver || item.software || '驱动程序.zip',
            link: item.link || item.url || '#'
        }));
    }

    /**
     * 获取图片URL
     */
    getImageUrl(imagePath) {
        if (!imagePath) {
            return 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80';
        }

        // 处理相对路径
        if (imagePath.startsWith('/')) {
            return `${window.location.origin}${imagePath}`;
        }

        if (!imagePath.startsWith('http')) {
            return `${window.location.origin}/images/${imagePath}`;
        }

        return imagePath;
    }

    /**
     * 获取图标类名
     */
    getIconClass(iconType) {
        if (!iconType) return this.iconMapping.default;
        if (iconType.includes('fa-')) return iconType;

        const type = iconType.toLowerCase();
        return this.iconMapping[type] || this.iconMapping.default;
    }

    /**
     * 创建默认数据
     */
    createDefaultData() {
        return [
            {
                id: 1,
                name: "温度传感器芯片",
                description: "高精度温度传感芯片，支持多种接口协议",
                image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
                icon: "fas fa-thermometer-half",
                docs: "温度传感器芯片数据手册.pdf",
                driver: "温度传感器驱动v1.2.zip",
                link: "temperature-sensors.html"
            },
            {
                id: 2,
                name: "温湿度传感器芯片",
                description: "集成温度和湿度检测的复合传感器芯片",
                image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
                icon: "fas fa-tint",
                docs: "温湿度传感器芯片数据手册.pdf",
                driver: "温湿度传感器驱动v2.1.zip",
                link: "humidity-sensors.html"
            },
            {
                id: 3,
                name: "接口芯片",
                description: "多种通信接口转换芯片，支持多种协议",
                image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
                icon: "fas fa-plug",
                docs: "接口芯片数据手册.pdf",
                driver: "接口芯片驱动v1.0.zip",
                link: "interface-chips.html"
            }
        ];
    }
}

window.DataFormatter = DataFormatter;