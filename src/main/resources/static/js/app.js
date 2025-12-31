// js/app.js
import { DashboardController } from './controllers/dashboard.controller.js';
import { ProductController } from './controllers/product.controller.js';
import { SolutionController } from './controllers/solution.controller.js';
import { ModalController } from './controllers/modal.controller.js';
import { MessageService } from './services/message.service.js';

export class App {
    constructor() {
        this.messageService = new MessageService();
        this.dashboardController = new DashboardController();
        this.productController = new ProductController();
        this.solutionController = new SolutionController();
        this.modalController = new ModalController();
    }

    init() {
        console.log('Initializing application...');
        
        // 初始化消息服务
        this.messageService.init();
        
        // 初始化控制器
        this.dashboardController.init();
        this.productController.init();
        this.solutionController.init();
        
        // 检查API状态
        this.checkApiStatus();
        
        // 更新系统时间
        this.updateSystemTime();
        setInterval(() => this.updateSystemTime(), 1000);
        
        console.log('Application initialized successfully');
    }
    
    checkApiStatus() {
        // 检查API状态
        const statusIcon = document.getElementById('apiStatusIcon');
        const statusText = document.getElementById('apiStatusText');
        const footerStatus = document.getElementById('footerApiStatus');
        
        // 这里可以添加实际的API状态检查
        if (statusIcon && statusText && footerStatus) {
            statusIcon.style.color = '#28a745';
            statusText.textContent = 'API正常';
            footerStatus.textContent = 'API正常';
        }
    }
    
    updateSystemTime() {
        const now = new Date();
        const systemTimeElement = document.getElementById('systemTime');
        const lastUpdateElement = document.getElementById('lastUpdateTime');
        
        if (systemTimeElement) {
            systemTimeElement.textContent = now.toLocaleString('zh-CN');
        }
        
        if (lastUpdateElement) {
            lastUpdateElement.textContent = now.toLocaleTimeString('zh-CN');
        }
    }
}