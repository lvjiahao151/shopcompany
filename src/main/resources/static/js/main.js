
    // 轮播图功能 - 修复版
    document.addEventListener('DOMContentLoaded', function() {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slider-dot');
    const thumbnails = document.querySelectorAll('.thumbnail');
    const prevArrow = document.querySelector('.slider-arrow.prev');
    const nextArrow = document.querySelector('.slider-arrow.next');
    const progressBar = document.querySelector('.progress-bar');
    const indicatorCurrent = document.querySelector('.indicator-current');
    const indicatorTotal = document.querySelector('.indicator-total');

    let currentSlide = 0;
    const slideCount = slides.length;
    let slideInterval;
    const autoSlideDuration = 5000; // 5秒自动切换
    let isTransitioning = false;

    // 初始化指示器
    indicatorTotal.textContent = slideCount;

    // 显示幻灯片
    function showSlide(index) {
    if (isTransitioning) return;

    isTransitioning = true;

    // 隐藏当前幻灯片
    slides[currentSlide].classList.remove('active');

    // 更新当前索引
    if (index >= slideCount) currentSlide = 0;
    else if (index < 0) currentSlide = slideCount - 1;
    else currentSlide = index;

    // 显示新幻灯片
    setTimeout(() => {
    slides[currentSlide].classList.add('active');
    updateControls();
    indicatorCurrent.textContent = currentSlide + 1;

    // 重置进度条
    resetProgressBar();

    isTransitioning = false;
}, 10);
}

    // 更新控制元素状态
    function updateControls() {
    dots.forEach(dot => dot.classList.remove('active'));
    dots[currentSlide].classList.add('active');

    thumbnails.forEach(thumb => thumb.classList.remove('active'));
    thumbnails[currentSlide].classList.add('active');
}

    // 重置进度条
    function resetProgressBar() {
    progressBar.style.width = '0%';
    setTimeout(() => {
    progressBar.style.width = '100%';
}, 10);
}

    // 开始自动轮播
    function startAutoSlide() {
    clearInterval(slideInterval);
    resetProgressBar();
    slideInterval = setInterval(() => {
    showSlide(currentSlide + 1);
}, autoSlideDuration);
}

    // 点击圆点切换
    dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
    if (index !== currentSlide) {
    showSlide(index);
    startAutoSlide();
}
});
});

    // 点击缩略图切换
    thumbnails.forEach((thumb, index) => {
    thumb.addEventListener('click', () => {
    if (index !== currentSlide) {
    showSlide(index);
    startAutoSlide();
}
});
});

    // 点击箭头切换
    prevArrow.addEventListener('click', () => {
    showSlide(currentSlide - 1);
    startAutoSlide();
});

    nextArrow.addEventListener('click', () => {
    showSlide(currentSlide + 1);
    startAutoSlide();
});

    // 鼠标悬停时停止自动轮播
    const slider = document.querySelector('.slider');
    slider.addEventListener('mouseenter', () => {
    clearInterval(slideInterval);
    progressBar.style.transition = 'none';
});

    slider.addEventListener('mouseleave', () => {
    startAutoSlide();
    progressBar.style.transition = 'width 0.1s linear';
});

    // 触摸滑动支持
    let touchStartX = 0;
    let touchEndX = 0;

    slider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    clearInterval(slideInterval);
});

    slider.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const threshold = 50;

    if (touchStartX - touchEndX > threshold) {
    // 向左滑动，下一张
    showSlide(currentSlide + 1);
} else if (touchEndX - touchStartX > threshold) {
    // 向右滑动，上一张
    showSlide(currentSlide - 1);
}

    startAutoSlide();
});

    // 初始化轮播
    showSlide(0);
    startAutoSlide();

    // 返回顶部功能
    const backToTop = document.getElementById('back-to-top');
    backToTop.addEventListener('click', () => {
    window.scrollTo({
    top: 0,
    behavior: 'smooth'
});
});

    // 在线咨询
    const onlineConsult = document.getElementById('online-consult');
    onlineConsult.addEventListener('click', () => {
    alert('在线咨询功能即将开启，敬请期待！');
});

    // 显示/隐藏返回顶部按钮
    window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
    backToTop.style.display = 'flex';
} else {
    backToTop.style.display = 'flex';
}
});
});
