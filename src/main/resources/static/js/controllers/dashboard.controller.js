import { ApiService } from '../services/api.js';
import { ProductService } from '../services/product.service.js';
import { SolutionService } from '../services/solution.service.js';
import { safeSetText, toggleElement } from '../utils/dom.js';
import { formatDate } from '../utils/formatter.js';

export class DashboardController {
    constructor() {
        this.productService = new ProductService();
        this.solutionService = new SolutionService();
        this.state = {
            isApiHealthy: false,
            totalProducts: 0,
            totalSolutions: 0
        };

        this.init();
    }

    async init() {
        await this.checkApiHealth();
        await this.loadStats();
        this.startTimers();
    }

    // 检查API健康状态
    async checkApiHealth() {
        this.state.isApiHealthy = await ApiService.checkHealth();
        this.updateApiStatusIndicator();
    }

    // 更新API状态指示器
    updateApiStatusIndicator() {
        const indicator = document.querySelector('.api-status-icon');
        const statusText = document.getElementById('apiStatusText');

        if (indicator) {
            indicator.style.color = this.state.isApiHealthy ? '#26a269' : '#dc3545';
        }

        if (statusText) {
            statusText.textContent = this.state.isApiHealthy ? '正常' : '异常';
        }
    }

    // 加载统计数据
    async loadStats() {
        try {
            // 加载产品统计
            const productResult = await this.productService.getProducts(1, 1);
            this.state.totalProducts = productResult.totalProducts;

            // 加载解决方案统计
            const solutionResult = await this.solutionService.getSolutions(1, 1);
            this.state.totalSolutions = solutionResult.totalSolutions;

            this.updateDashboardStats();
        } catch (error) {
            console.error('加载统计数据失败:', error);
        }
    }

    // 更新仪表板统计
    updateDashboardStats() {
        // 更新产品统计
        safeSetText('totalProducts', this.state.totalProducts);
        safeSetText('activeProducts', this.state.totalProducts);
        safeSetText('productCount', this.state.totalProducts);

        // 模拟其他统计数据
        safeSetText('todayProducts', '0');
        safeSetText('monthViews', '1245');
        safeSetText('viewsChange', '+12.5%');

        // 更新最后更新时间
        const now = new Date();
        const currentTime = now.toLocaleString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit'
        });

        safeSetText('lastUpdateTime', currentTime);
        safeSetText('lastUpdate', formatDate(now));
    }

    // 启动定时器
    startTimers() {
        // 每30秒检查API状态
        setInterval(() => this.checkApiHealth(), 30000);

        // 每秒更新时间
        setInterval(() => this.updateSystemTime(), 1000);

        // 每5分钟刷新统计数据
        setInterval(() => this.loadStats(), 300000);
    }

    // 更新系统时间
    updateSystemTime() {
        const now = new Date();
        const timeString = now.toLocaleString('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        });

        safeSetText('systemTime', timeString);
    }

    // 刷新仪表板
    async refreshDashboard() {
        await this.loadStats();
        this.showMessage('仪表板数据已刷新', 'success');
    }

    // 显示最近活动
    loadRecentActivities() {
        // 这里可以加载最近的活动记录
        const activities = [
            { type: 'add', text: '添加了新产品 "温度传感器"', time: '刚刚' },
            { type: 'edit', text: '更新了产品 "压力传感器"', time: '10分钟前' },
            { type: 'user', text: '管理员登录系统', time: '1小时前' },
            { type: 'solution', text: '添加了解决方案 "工业自动化"', time: '2小时前' }
        ];

        const container = document.getElementById('recentActivities');
        if (!container) return;

        container.innerHTML = '';
        activities.forEach(activity => {
            const iconClass = {
                'add': 'fa-plus text-success',
                'edit': 'fa-edit text-warning',
                'user': 'fa-user text-info',
                'solution': 'fa-cogs text-primary'
            }[activity.type];

            const item = document.createElement('div');
            item.className = 'activity-item';
            item.innerHTML = `
                <div class="activity-icon">
                    <i class="fas ${iconClass}"></i>
                </div>
                <div class="activity-content">
                    <p>${activity.text}</p>
                    <small>${activity.time}</small>
                </div>
            `;
            container.appendChild(item);
        });
    }

    // 生成图表数据
    generateChartData() {
        // 这里可以生成图表数据
        const chartContainer = document.getElementById('productsChart');
        if (!chartContainer) return;

        const categories = ['温度传感器', '压力传感器', '湿度传感器', '位移传感器', '光学传感器'];
        const data = categories.map(() => Math.floor(Math.random() * 100));
        const total = data.reduce((a, b) => a + b, 0);

        chartContainer.innerHTML = `
            <div style="padding: 20px;">
                <div style="display: flex; align-items: center; justify-content: center; height: 200px; margin-bottom: 20px;">
                    <div style="display: flex; align-items: flex-end; gap: 10px; height: 150px;">
                        ${data.map((value, index) => `
                            <div style="display: flex; flex-direction: column; align-items: center;">
                                <div style="width: 40px; background: ${this.getChartColor(index)}; height: ${(value / Math.max(...data)) * 100}px; border-radius: 4px 4px 0 0;"></div>
                                <div style="font-size: 12px; margin-top: 5px; transform: rotate(-45deg);">${categories[index].substring(0, 3)}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px;">
                    ${categories.map((category, index) => `
                        <div style="display: flex; align-items: center; gap: 8px; padding: 8px; background: #f5f7fa; border-radius: 6px;">
                            <div style="width: 12px; height: 12px; background: ${this.getChartColor(index)}; border-radius: 2px;"></div>
                            <div style="flex: 1; font-size: 12px;">${category}</div>
                            <div style="font-weight: 600; font-size: 12px;">${((data[index] / total) * 100).toFixed(1)}%</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    getChartColor(index) {
        const colors = ['#1a237e', '#283593', '#303f9f', '#3949ab', '#3f51b5'];
        return colors[index % colors.length];
    }

    // 显示消息
    showMessage(text, type = 'info') {
        // 这里可以集成消息系统
        console.log(`${type}: ${text}`);
    }
}