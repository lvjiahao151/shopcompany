/**
 * 轮播图组件
 */

class Carousel {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;

        this.track = this.container.querySelector('.slider-track');
        this.slides = Array.from(this.track.children);
        this.prevBtn = this.container.querySelector('.slider-nav.prev');
        this.nextBtn = this.container.querySelector('.slider-nav.next');
        this.indicators = Array.from(this.container.querySelectorAll('.indicator'));

        this.currentIndex = 0;
        this.slideCount = this.slides.length;
        this.isAnimating = false;
        this.autoplayInterval = null;
        this.autoplayDelay = 5000;

        this.init();
    }

    init() {
        this.setupLayout();
        this.bindEvents();
        this.startAutoplay();
        this.updateSlideState();
    }

    setupLayout() {
        // 设置轨道宽度
        this.track.style.width = `${this.slideCount * 100}%`;

        // 设置每个幻灯片的宽度
        this.slides.forEach(slide => {
            slide.style.width = `${100 / this.slideCount}%`;
        });
    }

    bindEvents() {
        // 上一张/下一张按钮
        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', () => this.prev());
        }

        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', () => this.next());
        }

        // 指示器
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goTo(index));
        });

        // 触摸事件
        this.setupTouchEvents();

        // 鼠标悬停暂停自动播放
        this.container.addEventListener('mouseenter', () => this.pauseAutoplay());
        this.container.addEventListener('mouseleave', () => this.startAutoplay());

        // 键盘导航
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') this.prev();
            if (e.key === 'ArrowRight') this.next();
        });
    }

    setupTouchEvents() {
        let startX = 0;
        let endX = 0;
        let isSwiping = false;

        this.container.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isSwiping = true;
            this.pauseAutoplay();
        });

        this.container.addEventListener('touchmove', (e) => {
            if (!isSwiping) return;
            e.preventDefault();
        });

        this.container.addEventListener('touchend', (e) => {
            if (!isSwiping) return;

            endX = e.changedTouches[0].clientX;
            const diff = startX - endX;

            if (Math.abs(diff) > 50) {
                if (diff > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }

            isSwiping = false;
            this.startAutoplay();
        });
    }

    goTo(index) {
        if (this.isAnimating || index === this.currentIndex) return;

        this.isAnimating = true;
        this.currentIndex = index;

        // 更新轨道位置
        this.track.style.transform = `translateX(-${this.currentIndex * (100 / this.slideCount)}%)`;

        // 更新状态
        this.updateSlideState();

        // 重置动画状态
        setTimeout(() => {
            this.isAnimating = false;
        }, 500);
    }

    next() {
        let nextIndex = this.currentIndex + 1;
        if (nextIndex >= this.slideCount) nextIndex = 0;
        this.goTo(nextIndex);
    }

    prev() {
        let prevIndex = this.currentIndex - 1;
        if (prevIndex < 0) prevIndex = this.slideCount - 1;
        this.goTo(prevIndex);
    }

    updateSlideState() {
        // 更新幻灯片active状态
        this.slides.forEach((slide, index) => {
            slide.classList.toggle('active', index === this.currentIndex);
            slide.setAttribute('aria-hidden', index !== this.currentIndex);
        });

        // 更新指示器
        this.indicators.forEach((indicator, index) => {
            indicator.classList.toggle('active', index === this.currentIndex);
        });

        // 更新ARIA标签
        this.slides[this.currentIndex].setAttribute('aria-hidden', 'false');
    }

    startAutoplay() {
        this.stopAutoplay();
        this.autoplayInterval = setInterval(() => this.next(), this.autoplayDelay);
    }

    pauseAutoplay() {
        this.stopAutoplay();
    }

    stopAutoplay() {
        if (this.autoplayInterval) {
            clearInterval(this.autoplayInterval);
            this.autoplayInterval = null;
        }
    }

    destroy() {
        this.stopAutoplay();
        // 清理事件监听器
        if (this.prevBtn) this.prevBtn.removeEventListener('click', () => this.prev());
        if (this.nextBtn) this.nextBtn.removeEventListener('click', () => this.next());

        this.indicators.forEach(indicator => {
            indicator.removeEventListener('click', () => {});
        });
    }
}

// 初始化所有轮播图
document.addEventListener('DOMContentLoaded', () => {
    const carousels = document.querySelectorAll('.slider-container');

    carousels.forEach((container, index) => {
        if (!container.id) {
            container.id = `carousel-${index}`;
        }

        window[`carousel${index}`] = new Carousel(container.id);
    });
});

// 导出Carousel类供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Carousel;
}