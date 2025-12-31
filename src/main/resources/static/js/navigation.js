/**
 * 导航相关功能
 */

class NavigationManager {
    constructor() {
        this.dropdowns = [];
        this.mobileMenuActive = false;
        this.init();
    }

    init() {
        this.initDesktopDropdowns();
        this.initMobileNavigation();
        this.initStickyHeader();
        this.initSmoothScroll();
    }

    initDesktopDropdowns() {
        this.dropdowns = document.querySelectorAll('.has-dropdown');

        this.dropdowns.forEach(dropdown => {
            dropdown.addEventListener('mouseenter', () => this.showDropdown(dropdown));
            dropdown.addEventListener('mouseleave', () => this.hideDropdown(dropdown));
        });
    }

    showDropdown(dropdown) {
        clearTimeout(dropdown.hideTimeout);
        const menu = dropdown.querySelector('.dropdown, .mega-dropdown');

        if (menu) {
            menu.style.opacity = '1';
            menu.style.visibility = 'visible';
            menu.style.transform = 'translateY(0)';
        }
    }

    hideDropdown(dropdown) {
        dropdown.hideTimeout = setTimeout(() => {
            const menu = dropdown.querySelector('.dropdown, .mega-dropdown');

            if (menu) {
                menu.style.opacity = '0';
                menu.style.visibility = 'hidden';
                menu.style.transform = 'translateY(10px)';
            }
        }, 200);
    }

    initMobileNavigation() {
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mobileMenu = document.getElementById('mobileMenu');

        if (mobileMenuBtn && mobileMenu) {
            mobileMenuBtn.addEventListener('click', () => this.toggleMobileMenu(mobileMenu));

            // 关闭按钮
            const closeBtn = mobileMenu.querySelector('.close-menu');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => this.closeMobileMenu(mobileMenu));
            }

            // 点击外部关闭
            mobileMenu.addEventListener('click', (e) => {
                if (e.target === mobileMenu) {
                    this.closeMobileMenu(mobileMenu);
                }
            });

            // 键盘控制
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.mobileMenuActive) {
                    this.closeMobileMenu(mobileMenu);
                }
            });
        }

        // 移动端下拉菜单
        this.initMobileDropdowns();
    }

    toggleMobileMenu(menu) {
        this.mobileMenuActive = !this.mobileMenuActive;

        if (this.mobileMenuActive) {
            menu.classList.add('active');
            document.body.style.overflow = 'hidden';
        } else {
            this.closeMobileMenu(menu);
        }
    }

    closeMobileMenu(menu) {
        this.mobileMenuActive = false;
        menu.classList.remove('active');
        document.body.style.overflow = '';
    }

    initMobileDropdowns() {
        const mobileDropdowns = document.querySelectorAll('.mobile-nav .has-dropdown > a');

        mobileDropdowns.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const parent = this.parentElement;
                parent.classList.toggle('active');
            });
        });
    }

    initStickyHeader() {
        const header = document.querySelector('.main-header');
        const observer = new IntersectionObserver(
            ([e]) => {
                if (e.intersectionRatio < 1) {
                    header.classList.add('sticky');
                } else {
                    header.classList.remove('sticky');
                }
            },
            { threshold: [1] }
        );

        if (header) {
            observer.observe(header);
        }
    }

    initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();

                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    window.scrollTo({
                        top: targetElement.offsetTop - 80,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// 初始化导航管理
document.addEventListener('DOMContentLoaded', () => {
    window.navigationManager = new NavigationManager();
});