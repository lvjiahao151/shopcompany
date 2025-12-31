export class MessageService {
    constructor() {
        this.messageArea = document.getElementById('messageArea');
        this.init();
    }

    init() {
        if (!this.messageArea) {
            this.messageArea = document.createElement('div');
            this.messageArea.id = 'messageArea';
            this.messageArea.className = 'message-area';
            document.body.appendChild(this.messageArea);
        }
    }

    showMessage(type, text, duration = 5000) {
        const message = document.createElement('div');
        message.className = `message ${type}`;
        message.innerHTML = `
            <div class="message-content">
                <i class="fas fa-${this.getIcon(type)}"></i>
                <span>${text}</span>
            </div>
        `;

        this.messageArea.appendChild(message);
        message.style.display = 'block';

        // 自动消失
        setTimeout(() => {
            message.style.opacity = '0';
            message.style.transform = 'translateX(20px)';
            setTimeout(() => message.remove(), 300);
        }, duration);

        // 点击关闭
        message.onclick = () => message.remove();
    }

    getIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    success(text, duration = 5000) {
        this.showMessage('success', text, duration);
    }

    error(text, duration = 5000) {
        this.showMessage('error', text, duration);
    }

    warning(text, duration = 5000) {
        this.showMessage('warning', text, duration);
    }

    info(text, duration = 5000) {
        this.showMessage('info', text, duration);
    }

    clearAll() {
        this.messageArea.innerHTML = '';
    }
}