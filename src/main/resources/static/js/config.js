// API配置
const API_CONFIG = {
    BASE_URL: 'http://localhost:8080/api',
    ENDPOINTS: {
        PRODUCTS: '/products',
        SOLUTIONS: '/solutions',
        UPLOAD: '/upload',
        HEALTH: '/health'
    },
    DEFAULT_PAGE_SIZE: 10,
    MAX_UPLOAD_SIZE: 10 * 1024 * 1024 // 10MB
};

// 应用常量
const APP_CONSTANTS = {
    IMAGE_TYPES: {
        ICON: 'icon',
        URL: 'url',
        UPLOAD: 'upload'
    },
    STATUS: {
        ACTIVE: 1,
        INACTIVE: 0
    },
    DEFAULT_ICON: 'fa-thermometer-half'
};

export { API_CONFIG, APP_CONSTANTS };