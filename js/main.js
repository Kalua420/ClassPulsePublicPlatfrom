// Main JavaScript for Portfolio Website

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all modules
    initNavbar();
    initCounterAnimation();
    initScrollReveal();
    initProjectFilter();
    initFormHandling();
    initSmoothScroll();
    initTiltEffect();
    initFAQ();
    initScreenshotGallery();
    loadSiteSettings();
});

// ===== Navbar Scroll Effect =====
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    
    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Mobile menu toggle
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            navLinks.classList.toggle('mobile-open');
        });
    }
    
    // Active link on scroll
    const sections = document.querySelectorAll('section[id]');
    const navItems = document.querySelectorAll('.nav-links a');
    
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${current}`) {
                item.classList.add('active');
            }
        });
    });
}

// ===== Counter Animation =====
function initCounterAnimation() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    const animateCounter = (counter) => {
        const target = parseInt(counter.getAttribute('data-count'));
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;
        
        const updateCounter = () => {
            current += step;
            if (current < target) {
                counter.textContent = Math.floor(current);
                requestAnimationFrame(updateCounter);
            } else {
                counter.textContent = target;
            }
        };
        
        updateCounter();
    };
    
    // Intersection Observer for counters
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(counter => observer.observe(counter));
}

// ===== Scroll Reveal Animation =====
function initScrollReveal() {
    const revealElements = document.querySelectorAll(
        '.service-card, .feature-card, .problem-card, .role-detail-card, .pricing-card, ' +
        '.contact-card, .step, .faq-item, .demo-content, .demo-form-wrapper, .roi-content'
    );
    
    revealElements.forEach(el => el.classList.add('reveal'));
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { 
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    revealElements.forEach(el => observer.observe(el));
}

// ===== Project Filter =====
function initProjectFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filter = btn.getAttribute('data-filter');
            
            projectCards.forEach(card => {
                const category = card.getAttribute('data-category');
                
                if (filter === 'all' || category === filter) {
                    card.style.display = 'block';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 10);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(20px)';
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });
}

// ===== Form Handling =====
let csrfToken = null;

async function getCsrfToken() {
    if (csrfToken) return csrfToken;
    
    try {
        const response = await fetch('api/csrf-token.php', {
            credentials: 'same-origin'
        });
        const data = await response.json();
        if (data.success) {
            csrfToken = data.token;
            return csrfToken;
        }
    } catch (error) {
        console.error('Failed to get CSRF token:', error);
    }
    return null;
}

function initFormHandling() {
    const demoForm = document.getElementById('demo-form');
    const contactForm = document.getElementById('contact-form');
    
    // Phone number validation and formatting
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        // Only allow numbers, +, spaces, and hyphens
        input.addEventListener('input', (e) => {
            let value = e.target.value;
            // Remove any characters that aren't digits, +, space, or hyphen
            value = value.replace(/[^0-9+\s\-]/g, '');
            // Limit to 15 characters
            if (value.length > 15) {
                value = value.substring(0, 15);
            }
            e.target.value = value;
        });
        
        // Prevent pasting invalid characters
        input.addEventListener('paste', (e) => {
            e.preventDefault();
            const pastedText = (e.clipboardData || window.clipboardData).getData('text');
            const cleanedText = pastedText.replace(/[^0-9+\s\-]/g, '').substring(0, 15);
            document.execCommand('insertText', false, cleanedText);
        });
        
        // Validate on blur
        input.addEventListener('blur', (e) => {
            const value = e.target.value.replace(/[\s\-]/g, '');
            if (value.length > 0 && value.length < 10) {
                e.target.setCustomValidity('Phone number must be at least 10 digits');
            } else {
                e.target.setCustomValidity('');
            }
        });
    });
    
    const handleSubmit = async (form, event, endpoint) => {
        event.preventDefault();
        
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Show loading state
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;
        
        // Get CSRF token
        const token = await getCsrfToken();
        
        // Collect form data
        const formData = new FormData(form);
        if (token) {
            formData.append('csrf_token', token);
        }
        
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                body: formData,
                credentials: 'same-origin'
            });
            
            const result = await response.json();
            
            if (result.success) {
                showNotification(result.message, 'success');
                form.reset();
                // Refresh CSRF token after successful submission
                csrfToken = null;
                getCsrfToken();
            } else {
                showNotification(result.message || 'Something went wrong. Please try again.', 'error');
            }
            
        } catch (error) {
            console.error('Form submission error:', error);
            showNotification('Something went wrong. Please try again.', 'error');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    };
    
    if (demoForm) {
        demoForm.addEventListener('submit', (e) => handleSubmit(demoForm, e, 'submit-demo.php'));
    }
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => handleSubmit(contactForm, e, 'submit-contact.php'));
    }
    
    // Pre-fetch CSRF token
    getCsrfToken();
}

// ===== Notification System =====
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();
    
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 16px 24px;
        background: ${type === 'success' ? 'linear-gradient(135deg, #22c55e, #16a34a)' : 'linear-gradient(135deg, #ef4444, #dc2626)'};
        color: white;
        border-radius: 12px;
        display: flex;
        align-items: center;
        gap: 12px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Close button
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    });
    
    // Auto remove
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Add notification animations
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    .notification-close {
        background: none;
        border: none;
        color: white;
        font-size: 20px;
        cursor: pointer;
        margin-left: 10px;
    }
`;
document.head.appendChild(notificationStyles);

// ===== Smooth Scroll =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ===== Tilt Effect for Cards =====
function initTiltEffect() {
    const tiltElements = document.querySelectorAll('[data-tilt]');
    
    tiltElements.forEach(element => {
        element.addEventListener('mousemove', (e) => {
            const rect = element.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
        });
        
        element.addEventListener('mouseleave', () => {
            element.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });
}

// ===== Parallax Effect =====
window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    
    // Parallax for floating cards
    document.querySelectorAll('.floating-card').forEach((card, index) => {
        const speed = 0.1 + (index * 0.05);
        card.style.transform = `translateY(${scrolled * speed}px)`;
    });
});

// ===== Preloader (Optional) =====
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});


// ===== FAQ Accordion =====
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', () => {
            // Close other items
            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            
            // Toggle current item
            item.classList.toggle('active');
        });
    });
}


// ===== Screenshot Gallery =====
function initScreenshotGallery() {
    const viewButtons = document.querySelectorAll('.btn-view-screenshots');
    const closeButtons = document.querySelectorAll('.btn-close-screenshots');
    
    viewButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const role = btn.getAttribute('data-role');
            const gallery = document.getElementById(`screenshots-${role}`);
            const galleryContainer = gallery.querySelector('.screenshots-gallery');
            
            // Close all other galleries
            document.querySelectorAll('.role-screenshots').forEach(g => {
                if (g !== gallery) g.classList.remove('active');
            });
            
            // Toggle current gallery
            gallery.classList.toggle('active');
            
            // Update button text
            if (gallery.classList.contains('active')) {
                btn.innerHTML = '<i class="fas fa-times"></i> Hide Screenshots';
                
                // Load screenshots from API if not already loaded
                if (!gallery.dataset.loaded) {
                    await loadScreenshots(role, galleryContainer);
                    gallery.dataset.loaded = 'true';
                }
                
                // Scroll to gallery
                setTimeout(() => {
                    gallery.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 100);
            } else {
                btn.innerHTML = '<i class="fas fa-images"></i> View Screenshots';
            }
        });
    });
    
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const gallery = btn.closest('.role-screenshots');
            gallery.classList.remove('active');
            
            // Reset the view button
            const roleCard = gallery.closest('.role-detail-card');
            const viewBtn = roleCard.querySelector('.btn-view-screenshots');
            viewBtn.innerHTML = '<i class="fas fa-images"></i> View Screenshots';
        });
    });
}

// Load screenshots from API
async function loadScreenshots(role, container) {
    // Show loading state
    container.innerHTML = `
        <div class="screenshots-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <span>Loading screenshots...</span>
        </div>
    `;
    
    try {
        const response = await fetch(`api/screenshots.php?role=${role}`);
        const data = await response.json();
        
        if (data.success && data.data.length > 0) {
            const isMobile = role === 'teacher' || role === 'student';
            container.className = `screenshots-gallery ${isMobile ? 'mobile-screenshots' : ''}`;
            
            container.innerHTML = data.data.map(screenshot => `
                <div class="screenshot-item ${isMobile ? 'mobile' : ''}" onclick="openScreenshotModal('${screenshot.image_url}', '${screenshot.title.replace(/'/g, "\\'")}')">
                    <img src="${screenshot.image_url}" alt="${screenshot.title}" loading="lazy">
                    <p>${screenshot.title}</p>
                </div>
            `).join('');
        } else {
            container.innerHTML = `
                <div class="screenshots-empty">
                    <i class="fas fa-image"></i>
                    <span>No screenshots available yet</span>
                </div>
            `;
        }
    } catch (error) {
        console.error('Failed to load screenshots:', error);
        container.innerHTML = `
            <div class="screenshots-error">
                <i class="fas fa-exclamation-triangle"></i>
                <span>Failed to load screenshots</span>
            </div>
        `;
    }
}

// Screenshot Modal with Navigation
let currentScreenshots = [];
let currentScreenshotIndex = 0;

function openScreenshotModal(src, alt) {
    // Find all screenshots in the currently active gallery
    const activeGallery = document.querySelector('.role-screenshots.active .screenshots-gallery');
    if (activeGallery) {
        const items = activeGallery.querySelectorAll('.screenshot-item');
        currentScreenshots = Array.from(items).map(item => ({
            src: item.querySelector('img')?.src || item.dataset?.src,
            alt: item.querySelector('p')?.textContent || item.querySelector('img')?.alt || 'Screenshot'
        })).filter(s => s.src);
        
        // Find current index
        currentScreenshotIndex = currentScreenshots.findIndex(s => s.src === src);
        if (currentScreenshotIndex === -1) currentScreenshotIndex = 0;
    }
    
    // Create modal if doesn't exist
    let modal = document.querySelector('.screenshot-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'screenshot-modal';
        modal.innerHTML = `
            <button class="screenshot-modal-close"><i class="fas fa-times"></i></button>
            <button class="screenshot-modal-nav prev"><i class="fas fa-chevron-left"></i></button>
            <img src="" alt="">
            <button class="screenshot-modal-nav next"><i class="fas fa-chevron-right"></i></button>
            <div class="screenshot-modal-info">
                <span class="screenshot-modal-title"></span>
                <span class="screenshot-modal-counter"></span>
            </div>
        `;
        document.body.appendChild(modal);
        
        // Close on click outside or close button
        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.closest('.screenshot-modal-close')) {
                closeScreenshotModal();
            }
        });
        
        // Navigation buttons
        modal.querySelector('.screenshot-modal-nav.prev').addEventListener('click', (e) => {
            e.stopPropagation();
            navigateScreenshot(-1);
        });
        
        modal.querySelector('.screenshot-modal-nav.next').addEventListener('click', (e) => {
            e.stopPropagation();
            navigateScreenshot(1);
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', handleModalKeydown);
    }
    
    updateModalContent(src, alt);
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeScreenshotModal() {
    const modal = document.querySelector('.screenshot-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function handleModalKeydown(e) {
    const modal = document.querySelector('.screenshot-modal');
    if (!modal || !modal.classList.contains('active')) return;
    
    switch (e.key) {
        case 'Escape':
            closeScreenshotModal();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            navigateScreenshot(-1);
            break;
        case 'ArrowRight':
            e.preventDefault();
            navigateScreenshot(1);
            break;
    }
}

function navigateScreenshot(direction) {
    if (currentScreenshots.length === 0) return;
    
    currentScreenshotIndex += direction;
    
    // Loop around
    if (currentScreenshotIndex < 0) {
        currentScreenshotIndex = currentScreenshots.length - 1;
    } else if (currentScreenshotIndex >= currentScreenshots.length) {
        currentScreenshotIndex = 0;
    }
    
    const screenshot = currentScreenshots[currentScreenshotIndex];
    updateModalContent(screenshot.src, screenshot.alt);
}

function updateModalContent(src, alt) {
    const modal = document.querySelector('.screenshot-modal');
    if (!modal) return;
    
    const modalImg = modal.querySelector('img');
    const modalTitle = modal.querySelector('.screenshot-modal-title');
    const modalCounter = modal.querySelector('.screenshot-modal-counter');
    
    // Add loading state
    modalImg.style.opacity = '0.5';
    
    modalImg.onload = () => {
        modalImg.style.opacity = '1';
    };
    
    modalImg.src = src;
    modalImg.alt = alt || 'Screenshot';
    
    if (modalTitle) {
        modalTitle.textContent = alt || '';
    }
    
    if (modalCounter && currentScreenshots.length > 1) {
        modalCounter.textContent = `${currentScreenshotIndex + 1} / ${currentScreenshots.length}`;
    } else if (modalCounter) {
        modalCounter.textContent = '';
    }
    
    // Update nav button visibility
    const prevBtn = modal.querySelector('.screenshot-modal-nav.prev');
    const nextBtn = modal.querySelector('.screenshot-modal-nav.next');
    
    if (currentScreenshots.length <= 1) {
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';
    } else {
        prevBtn.style.display = 'flex';
        nextBtn.style.display = 'flex';
    }
}


// ===== Load Site Settings from Database =====
async function loadSiteSettings() {
    try {
        const response = await fetch('api/site-settings.php');
        const result = await response.json();
        
        if (result.success && result.data) {
            const settings = result.data;
            
            // Update contact info elements
            if (settings.site_email) {
                const siteEmailEl = document.getElementById('site-email');
                if (siteEmailEl) siteEmailEl.textContent = settings.site_email;
            }
            
            if (settings.support_email) {
                const supportEmailEl = document.getElementById('support-email');
                if (supportEmailEl) supportEmailEl.textContent = settings.support_email;
            }
            
            if (settings.site_phone) {
                const sitePhoneEl = document.getElementById('site-phone');
                if (sitePhoneEl) sitePhoneEl.textContent = settings.site_phone;
            }
            
            if (settings.site_address) {
                const siteAddressEl = document.getElementById('site-address');
                if (siteAddressEl) siteAddressEl.textContent = settings.site_address;
            }
            
            if (settings.address_holding) {
                const addressHoldingEl = document.getElementById('address-holding');
                if (addressHoldingEl) addressHoldingEl.textContent = settings.address_holding + ', ';
            }
        }
    } catch (error) {
        console.error('Failed to load site settings:', error);
        // Keep default values if API fails
    }
}

