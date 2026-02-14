// ===================================
// Theme Toggle Functionality
// ===================================
const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;

// Check for saved theme preference or default to light mode
const currentTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', currentTheme);
updateThemeIcon(currentTheme);

themeToggle.addEventListener('click', () => {
    const theme = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    updateThemeIcon(theme);
});

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
}

// ===================================
// Navbar Scroll Effect
// ===================================
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
    if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }

    // Update active nav link based on scroll position
    updateActiveNavLink();
});

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.scrollY;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ===================================
// Mobile Navigation Toggle
// ===================================
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a nav link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
    }
});

// ===================================
// Smooth Scrolling for Navigation Links
// ===================================
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href');
        const targetSection = document.querySelector(targetId);

        if (targetSection) {
            const offsetTop = targetSection.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ===================================
// Scroll to Top Button
// ===================================
const scrollTopBtn = document.getElementById('scroll-top');

window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
        scrollTopBtn.classList.add('visible');
    } else {
        scrollTopBtn.classList.remove('visible');
    }
});

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// ===================================
// Typing Animation in Hero Section
// ===================================
const typingText = document.getElementById('typing-text');
const titles = [
    'Google Cloud Arcade Facilitator',
    'GDG On Campus Cloud Lead',
    'Full Stack Developer',
    'AI & ML Enthusiast',
    'CSE Undergraduate \'26'
];

let titleIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingSpeed = 100;

function typeText() {
    const currentTitle = titles[titleIndex];

    if (!isDeleting) {
        typingText.textContent = currentTitle.substring(0, charIndex + 1);
        charIndex++;

        if (charIndex === currentTitle.length) {
            isDeleting = true;
            typingSpeed = 2000; // Pause before deleting
        } else {
            typingSpeed = 100;
        }
    } else {
        typingText.textContent = currentTitle.substring(0, charIndex - 1);
        charIndex--;

        if (charIndex === 0) {
            isDeleting = false;
            titleIndex = (titleIndex + 1) % titles.length;
            typingSpeed = 500; // Pause before typing next title
        } else {
            typingSpeed = 50;
        }
    }

    setTimeout(typeText, typingSpeed);
}

// Start typing animation
typeText();

// ===================================
// Animated Counter for Stats
// ===================================
function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000; // 2 seconds
    const increment = target / (duration / 16); // 60 FPS
    let current = 0;

    const updateCounter = () => {
        current += increment;
        if (current < target) {
            element.textContent = Math.ceil(current);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };

    updateCounter();
}

// ===================================
// Skill Progress Bar Animation
// ===================================
function animateSkillBars() {
    const skillBars = document.querySelectorAll('.skill-progress');

    skillBars.forEach(bar => {
        const progress = bar.getAttribute('data-progress');
        bar.style.width = progress + '%';
    });
}

// ===================================
// Scroll Reveal Animation
// ===================================
function revealOnScroll() {
    const reveals = document.querySelectorAll('.reveal');

    reveals.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < window.innerHeight - elementVisible) {
            element.classList.add('active');
        }
    });
}

// Add reveal class to elements
window.addEventListener('DOMContentLoaded', () => {
    const elementsToReveal = document.querySelectorAll(
        '.about-content, .skills-category, .resume-category, ' +
        '.publication-card, .project-card, .contact-content'
    );

    elementsToReveal.forEach(element => {
        element.classList.add('reveal');
    });
});

window.addEventListener('scroll', revealOnScroll);

// ===================================
// Intersection Observer for Animations
// ===================================
const observerOptions = {
    threshold: 0.2,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Animate stat counters
            if (entry.target.classList.contains('stat-number')) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }

            // Animate skill bars
            if (entry.target.closest('.skills-grid')) {
                animateSkillBars();
                observer.unobserve(entry.target);
            }
        }
    });
}, observerOptions);

// Observe stat counters
document.querySelectorAll('.stat-number').forEach(stat => {
    observer.observe(stat);
});

// Observe skills section
const skillsSection = document.querySelector('.skills-grid');
if (skillsSection) {
    observer.observe(skillsSection);
}

// ===================================
// Contact Form Handling
// ===================================
const scriptURL = 'https://script.google.com/macros/s/AKfycbz76MOBpIyjlYtwDP8KJk3YMqEs6VgIHI-LuUGTWyqtHGoXjzPHa1sQJ--CdnHrOUM/exec';
const contactForm = document.forms['submit-to-google-sheet'];
const formStatus = document.getElementById('form-status');
const submitBtn = contactForm.querySelector('.btn-submit');

try {
    contactForm.addEventListener('submit', e => {
        e.preventDefault();

        // Disable button and show loading state
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <span>Sending...</span>
            <i class="fas fa-spinner fa-spin"></i>
        `;

        fetch(scriptURL, { method: 'POST', body: new FormData(contactForm) })
            .then(response => {
                // Success state
                submitBtn.innerHTML = `
                    <span>Message Sent!</span>
                    <i class="fas fa-check-circle"></i>
                `;
                submitBtn.style.backgroundColor = "#28a745";

                // Show success message
                // showFormStatus('Thank you for your message! I\'ll get back to you soon.', 'success');

                // Reset form
                contactForm.reset();

                // Reset button after 5 seconds
                setTimeout(() => {
                    submitBtn.innerHTML = `
                        <span>Send Message</span>
                        <i class="fas fa-paper-plane"></i>
                    `;
                    submitBtn.disabled = false;
                    submitBtn.style.backgroundColor = "";
                    formStatus.style.display = 'none';
                }, 5000);
            })
            .catch(error => {
                // Error state
                console.error('Error!', error.message);
                submitBtn.innerHTML = `
                    <span>Failed to Send</span>
                    <i class="fas fa-exclamation-circle"></i>
                `;
                submitBtn.style.backgroundColor = "#dc3545";

                // Show error message
                showFormStatus('Oops! Something went wrong. Please try again.', 'error');

                // Reset button after 5 seconds
                setTimeout(() => {
                    submitBtn.innerHTML = `
                        <span>Send Message</span>
                        <i class="fas fa-paper-plane"></i>
                    `;
                    submitBtn.disabled = false;
                    submitBtn.style.backgroundColor = "";
                }, 5000);
            });
    });
} catch (error) {
    console.error('Error!', error.message);
    if (submitBtn) {
        submitBtn.innerHTML = `
            <span>Failed to Send</span>
            <i class="fas fa-exclamation-circle"></i>
        `;
        submitBtn.style.backgroundColor = "#dc3545";

        setTimeout(() => {
            submitBtn.innerHTML = `
                <span>Send Message</span>
                <i class="fas fa-paper-plane"></i>
            `;
            submitBtn.disabled = false;
            submitBtn.style.backgroundColor = "";
        }, 5000);
    }
}

function showFormStatus(message, type) {
    formStatus.textContent = message;
    formStatus.className = type;
    formStatus.style.display = 'block';
}

// ===================================
// Citation Modal Functions
// ===================================
function showCitation() {
    const modal = document.getElementById('citation-modal');
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCitation() {
    const modal = document.getElementById('citation-modal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function copyCitation() {
    const citationText = document.querySelector('.citation-text p').textContent;

    // Copy to clipboard
    navigator.clipboard.writeText(citationText).then(() => {
        // Show success feedback
        const copyBtn = event.target.closest('button');
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';

        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy citation:', err);
        alert('Failed to copy citation. Please copy manually.');
    });
}

// Close modal when clicking outside
document.getElementById('citation-modal').addEventListener('click', (e) => {
    if (e.target.id === 'citation-modal') {
        closeCitation();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeCitation();
    }
});

// ===================================
// Visit Counter
// ===================================
function updateVisitCounter() {
    let visits = localStorage.getItem('visitCount') || 0;
    visits = parseInt(visits) + 1;
    localStorage.setItem('visitCount', visits);

    const visitCountElement = document.getElementById('visit-count');
    if (visitCountElement) {
        // Animate the counter
        animateVisitCount(visitCountElement, visits);
    }
}

function animateVisitCount(element, target) {
    let current = 0;
    const increment = Math.ceil(target / 50);

    const updateCount = () => {
        current += increment;
        if (current < target) {
            element.textContent = current;
            setTimeout(updateCount, 20);
        } else {
            element.textContent = target;
        }
    };

    updateCount();
}

// Initialize visit counter
updateVisitCounter();

// ===================================
// Profile Image Error Handling
// ===================================
const profileImages = document.querySelectorAll('.profile-img');
profileImages.forEach(img => {
    img.addEventListener('error', function () {
        // Use a placeholder gradient if image fails to load
        this.style.background = 'linear-gradient(135deg, var(--primary-color), var(--accent-color))';
        this.style.display = 'flex';
        this.style.alignItems = 'center';
        this.style.justifyContent = 'center';
        this.innerHTML = '<span style="font-size: 4rem; color: white; font-family: var(--font-display);">AM</span>';
    });
});

// Project image placeholder
const projectImages = document.querySelectorAll('.project-image img');
projectImages.forEach(img => {
    img.addEventListener('error', function () {
        this.style.background = 'linear-gradient(135deg, var(--bg-tertiary), var(--bg-secondary))';
        this.style.display = 'flex';
        this.style.alignItems = 'center';
        this.style.justifyContent = 'center';
    });
});

// ===================================
// Dynamic Year in Footer
// ===================================
const footerYear = document.querySelector('.footer-bottom p');
if (footerYear) {
    const currentYear = new Date().getFullYear();
    footerYear.innerHTML = footerYear.innerHTML.replace('2026', currentYear);
}

// ===================================
// Lazy Loading for Images
// ===================================
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                observer.unobserve(img);
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ===================================
// Accessibility: Skip to Content
// ===================================
function addSkipToContent() {
    const skipLink = document.createElement('a');
    skipLink.href = '#main-content';
    skipLink.textContent = 'Skip to main content';
    skipLink.className = 'skip-link';
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 0;
        background: var(--primary-color);
        color: white;
        padding: 8px;
        text-decoration: none;
        z-index: 100;
    `;

    skipLink.addEventListener('focus', () => {
        skipLink.style.top = '0';
    });

    skipLink.addEventListener('blur', () => {
        skipLink.style.top = '-40px';
    });

    document.body.insertBefore(skipLink, document.body.firstChild);
}

addSkipToContent();

// ===================================
// Performance: Debounce Scroll Events
// ===================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Optimize scroll event listeners
const optimizedScrollHandler = debounce(() => {
    revealOnScroll();
}, 50);

window.addEventListener('scroll', optimizedScrollHandler);

// ===================================
// Console Easter Egg
// ===================================
console.log('%c👨‍💻 Argha Mallick', 'font-size: 24px; font-weight: bold; color: #2c5f7f;');
console.log('%cFull Stack Developer | Cloud Enthusiast | AI & ML Explorer', 'font-size: 14px; color: #8b6f47;');
console.log('%cInterested in collaborating? Reach out at contact.arghamallick@gmail.com', 'font-size: 12px; color: #6b6b6b;');
console.log('%c\nPortfolio built with HTML, CSS, and JavaScript', 'font-size: 10px; font-style: italic;');

// ===================================
// Initialize All Functions on Load
// ===================================
window.addEventListener('DOMContentLoaded', () => {
    // Initial reveal check
    revealOnScroll();

    // Set initial active nav link
    updateActiveNavLink();

    // Add smooth reveal animations with delay
    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((element, index) => {
        element.style.transitionDelay = `${index * 0.1}s`;
    });

    console.log('Portfolio loaded successfully! 🚀');
});

// ===================================
// Print Preparation
// ===================================
window.addEventListener('beforeprint', () => {
    // Expand all sections before printing
    document.querySelectorAll('.reveal').forEach(element => {
        element.classList.add('active');
    });

    // Set all skill bars to full width
    document.querySelectorAll('.skill-progress').forEach(bar => {
        const progress = bar.getAttribute('data-progress');
        bar.style.width = progress + '%';
    });
});

// ===================================
// Service Worker Registration (Optional for PWA)
// ===================================
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered:', registration))
        //     .catch(error => console.log('SW registration failed:', error));
    });
}

// ===================================
// Dark Mode System Preference Detection
// ===================================
if (!localStorage.getItem('theme')) {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = prefersDark ? 'dark' : 'light';
    html.setAttribute('data-theme', theme);
    updateThemeIcon(theme);
}

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
        const theme = e.matches ? 'dark' : 'light';
        html.setAttribute('data-theme', theme);
        updateThemeIcon(theme);
    }
});

// ===================================
// Keyboard Navigation Enhancement
// ===================================
document.addEventListener('keydown', (e) => {
    // Alt + T: Toggle theme
    if (e.altKey && e.key === 't') {
        e.preventDefault();
        themeToggle.click();
    }

    // Alt + Up Arrow: Scroll to top
    if (e.altKey && e.key === 'ArrowUp') {
        e.preventDefault();
        scrollTopBtn.click();
    }
});

// ===================================
// Form Input Animation
// ===================================
const formInputs = document.querySelectorAll('.form-group input, .form-group textarea');

formInputs.forEach(input => {
    input.addEventListener('focus', function () {
        this.parentElement.classList.add('focused');
    });

    input.addEventListener('blur', function () {
        if (!this.value) {
            this.parentElement.classList.remove('focused');
        }
    });
});

// ===================================
// Network Status Indicator
// ===================================
window.addEventListener('online', () => {
    console.log('Connection restored ✅');
});

window.addEventListener('offline', () => {
    console.log('Connection lost ❌');
    showFormStatus('You are currently offline. Some features may not work.', 'error');
});

// ===================================
// Performance Monitoring
// ===================================
if ('performance' in window) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const perfData = performance.getEntriesByType('navigation')[0];
            console.log('📊 Performance Metrics:');
            console.log(`Page Load Time: ${perfData.loadEventEnd - perfData.fetchStart}ms`);
            console.log(`DOM Content Loaded: ${perfData.domContentLoadedEventEnd - perfData.fetchStart}ms`);
        }, 0);
    });
}