// ===================================
// Плавная прокрутка для навигации
// ===================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const targetPosition = target.offsetTop - headerHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// ===================================
// Мобильное меню
// ===================================
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const nav = document.getElementById('nav');

mobileMenuToggle.addEventListener('click', () => {
    nav.classList.toggle('active');
    const icon = mobileMenuToggle.querySelector('i');
    
    if (nav.classList.contains('active')) {
        icon.classList.remove('fa-bars');
        icon.classList.add('fa-times');
        nav.style.display = 'flex';
        nav.style.position = 'absolute';
        nav.style.top = '100%';
        nav.style.left = '0';
        nav.style.right = '0';
        nav.style.flexDirection = 'column';
        nav.style.background = 'rgba(10, 10, 10, 0.98)';
        nav.style.padding = '20px';
        nav.style.gap = '20px';
        nav.style.borderTop = '1px solid rgba(16, 185, 129, 0.2)';
    } else {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
        if (window.innerWidth <= 968) {
            nav.style.display = 'none';
        }
    }
});

// Закрытие мобильного меню при клике на ссылку
nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth <= 968) {
            nav.classList.remove('active');
            const icon = mobileMenuToggle.querySelector('i');
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
            nav.style.display = 'none';
        }
    });
});

// Адаптация меню при изменении размера окна
window.addEventListener('resize', () => {
    if (window.innerWidth > 968) {
        nav.style.display = 'flex';
        nav.style.position = 'static';
        nav.style.flexDirection = 'row';
        nav.style.background = 'transparent';
        nav.style.padding = '0';
        nav.style.gap = '35px';
        nav.style.borderTop = 'none';
        nav.classList.remove('active');
        const icon = mobileMenuToggle.querySelector('i');
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    } else if (!nav.classList.contains('active')) {
        nav.style.display = 'none';
    }
});

// ===================================
// Изменение header при прокрутке
// ===================================
const header = document.getElementById('header');
let lastScroll = 0;

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        header.style.boxShadow = '0 5px 20px rgba(16, 185, 129, 0.2)';
        header.style.background = 'rgba(10, 10, 10, 0.98)';
    } else {
        header.style.boxShadow = 'none';
        header.style.background = 'rgba(10, 10, 10, 0.95)';
    }
    
    lastScroll = currentScroll;
});

// ===================================
// Раскрывающаяся инструкция
// ===================================
const howToToggle = document.getElementById('howToToggle');
const howToContent = document.getElementById('howToContent');

howToToggle.addEventListener('click', () => {
    howToToggle.classList.toggle('active');
    howToContent.classList.toggle('active');
    
    // Плавная прокрутка к инструкции при открытии
    if (howToContent.classList.contains('active')) {
        setTimeout(() => {
            const headerHeight = document.querySelector('.header').offsetHeight;
            const togglePosition = howToToggle.offsetTop - headerHeight - 20;
            
            window.scrollTo({
                top: togglePosition,
                behavior: 'smooth'
            });
        }, 100);
    }
});

// ===================================
// Анимация элементов при скролле
// ===================================
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Элементы для анимации при скролле
const animateOnScroll = document.querySelectorAll(
    '.rate-card, .feature-card, .step, .currency-item, .support-content'
);

animateOnScroll.forEach(element => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(30px)';
    element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(element);
});

// ===================================
// Получение реальных курсов с CoinGecko API
// ===================================
async function fetchRealRates() {
    try {
        // API CoinGecko для получения цен BTC и USDT в рублях
        const response = await fetch(
            'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,tether&vs_currencies=rub&include_24hr_change=true'
        );
        
        if (!response.ok) {
            throw new Error('Ошибка при получении курсов');
        }
        
        const data = await response.json();
        
        // Обновление BTC/RUB
        const btcPrice = document.getElementById('btc-price');
        const btcChange = document.querySelector('.rate-card:nth-child(1) .change');
        
        if (data.bitcoin && btcPrice) {
            const btcRub = Math.round(data.bitcoin.rub);
            btcPrice.textContent = `₽${btcRub.toLocaleString('ru-RU')}`;
            
            // Обновление процента изменения
            if (data.bitcoin.rub_24h_change && btcChange) {
                const change = data.bitcoin.rub_24h_change.toFixed(1);
                const isPositive = change >= 0;
                
                btcChange.className = `change ${isPositive ? 'positive' : 'negative'}`;
                btcChange.innerHTML = `
                    <i class="fas fa-arrow-${isPositive ? 'up' : 'down'}"></i>
                    ${isPositive ? '+' : ''}${change}%
                `;
            }
        }
        
        // Обновление USDT/RUB
        const usdtPrice = document.getElementById('usdt-price');
        const usdtChange = document.querySelector('.rate-card:nth-child(2) .change');
        
        if (data.tether && usdtPrice) {
            const usdtRub = data.tether.rub.toFixed(2);
            usdtPrice.textContent = `₽${usdtRub}`;
            
            // Обновление процента изменения
            if (data.tether.rub_24h_change && usdtChange) {
                const change = data.tether.rub_24h_change.toFixed(1);
                const isPositive = change >= 0;
                
                usdtChange.className = `change ${isPositive ? 'positive' : 'negative'}`;
                usdtChange.innerHTML = `
                    <i class="fas fa-arrow-${isPositive ? 'up' : 'down'}"></i>
                    ${isPositive ? '+' : ''}${change}%
                `;
            }
        }
        
        // Добавление метки времени последнего обновления
        updateLastUpdateTime();
        
    } catch (error) {
        console.error('Ошибка при загрузке курсов:', error);
        // При ошибке показываем сообщение пользователю
        showRateError();
    }
}

// Обновление времени последнего обновления
function updateLastUpdateTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString('ru-RU', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    
    let updateIndicator = document.getElementById('last-update');
    if (!updateIndicator) {
        updateIndicator = document.createElement('p');
        updateIndicator.id = 'last-update';
        updateIndicator.style.cssText = `
            text-align: center;
            color: #9ca3af;
            font-size: 12px;
            margin-top: 10px;
        `;
        const ratesSection = document.querySelector('.rates .container');
        if (ratesSection) {
            ratesSection.appendChild(updateIndicator);
        }
    }
    
    updateIndicator.innerHTML = `
        <i class="fas fa-sync-alt"></i> 
        Обновлено: ${timeString}
    `;
}

// Показать ошибку загрузки курсов
function showRateError() {
    const btcPrice = document.getElementById('btc-price');
    const usdtPrice = document.getElementById('usdt-price');
    
    if (btcPrice) btcPrice.textContent = 'Загрузка...';
    if (usdtPrice) usdtPrice.textContent = 'Загрузка...';
}

// Инициализация и автоматическое обновление курсов
function initRates() {
    // Первая загрузка
    fetchRealRates();
    
    // Автообновление каждые 60 секунд
    setInterval(fetchRealRates, 60000);
}

// Запуск обновления курсов при загрузке страницы
initRates();

// ===================================
// Активная ссылка в навигации
// ===================================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

function highlightNavigation() {
    const scrollPosition = window.pageYOffset;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop - 100;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

window.addEventListener('scroll', highlightNavigation);

// ===================================
// Анимация счетчиков статистики
// ===================================
function animateCounter(element, target, duration = 2000) {
    let current = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target + '+';
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current) + '+';
        }
    }, 16);
}

// Анимация счетчика обменов при загрузке страницы
window.addEventListener('load', () => {
    const heroStats = document.querySelector('.hero-stats');
    if (heroStats) {
        const statObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const exchangeStat = entry.target.querySelector('.stat-item:first-child span');
                    if (exchangeStat && !exchangeStat.dataset.animated) {
                        exchangeStat.dataset.animated = 'true';
                        // Анимация числа от 0 до 1000
                        const originalText = exchangeStat.textContent;
                        exchangeStat.textContent = '0+';
                        
                        let count = 0;
                        const timer = setInterval(() => {
                            count += 50;
                            if (count >= 1000) {
                                exchangeStat.textContent = originalText;
                                clearInterval(timer);
                            } else {
                                exchangeStat.textContent = count + '+';
                            }
                        }, 30);
                    }
                    statObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        statObserver.observe(heroStats);
    }
});

// ===================================
// Эффект параллакса для hero-bg
// ===================================
window.addEventListener('scroll', () => {
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg) {
        const scrolled = window.pageYOffset;
        heroBg.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// ===================================
// Добавление ripple эффекта на кнопки
// ===================================
const buttons = document.querySelectorAll('.btn');

buttons.forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';
        ripple.classList.add('ripple');
        
        const rippleContainer = this.querySelector('.ripple');
        if (rippleContainer) {
            rippleContainer.remove();
        }
        
        this.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// CSS для ripple эффекта (добавляется динамически)
const style = document.createElement('style');
style.textContent = `
    .btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    .nav-link.active {
        color: var(--accent-bright-green);
    }
    
    .nav-link.active::after {
        width: 100%;
    }
`;
document.head.appendChild(style);

// ===================================
// Предзагрузка изображений и оптимизация
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    // Ленивая загрузка для изображений (если будут добавлены)
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                imageObserver.unobserve(img);
            }
        });
    });
    
    lazyImages.forEach(img => imageObserver.observe(img));
});

// ===================================
// Уведомление о cookies (опционально)
// ===================================
function showCookieNotice() {
    const cookieAccepted = localStorage.getItem('cookiesAccepted');
    
    if (!cookieAccepted) {
        const notice = document.createElement('div');
        notice.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            right: 20px;
            background: linear-gradient(135deg, rgba(26, 92, 69, 0.95), rgba(10, 61, 46, 0.95));
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 10px 40px rgba(16, 185, 129, 0.3);
            z-index: 10000;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 20px;
            max-width: 600px;
            margin: 0 auto;
            left: 50%;
            transform: translateX(-50%);
        `;
        
        notice.innerHTML = `
            <p style="margin: 0; color: #ffffff; font-size: 14px;">
                Мы используем cookies для улучшения работы сайта.
            </p>
            <button id="acceptCookies" style="
                background: #22c55e;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
                font-weight: 600;
                white-space: nowrap;
            ">
                Принять
            </button>
        `;
        
        document.body.appendChild(notice);
        
        document.getElementById('acceptCookies').addEventListener('click', () => {
            localStorage.setItem('cookiesAccepted', 'true');
            notice.style.animation = 'slideDown 0.3s ease forwards';
            setTimeout(() => notice.remove(), 300);
        });
    }
}

// Показать уведомление о cookies через 2 секунды после загрузки
setTimeout(showCookieNotice, 2000);

// CSS для анимации уведомления о cookies
const cookieStyle = document.createElement('style');
cookieStyle.textContent = `
    @keyframes slideDown {
        to {
            opacity: 0;
            transform: translateX(-50%) translateY(100px);
        }
    }
    
    @media (max-width: 768px) {
        #acceptCookies {
            font-size: 12px;
            padding: 8px 16px;
        }
    }
`;
document.head.appendChild(cookieStyle);

console.log('🚀 Diamond-Exchange website loaded successfully!');
