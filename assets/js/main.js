// Main JavaScript for Yash Rest Inn Website

document.addEventListener('DOMContentLoaded', function() {
    // Mobile Navigation Toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close mobile menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
    
    // Smooth Scrolling for Navigation Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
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
    
    // Booking Form Validation and Handling
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const checkin = document.getElementById('checkin').value;
            const checkout = document.getElementById('checkout').value;
            const adults = document.getElementById('adults').value;
            const children = document.getElementById('children').value;
            
            // Validate dates
            if (!checkin || !checkout) {
                alert('Please select both check-in and check-out dates.');
                return;
            }
            
            const checkinDate = new Date(checkin);
            const checkoutDate = new Date(checkout);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (checkinDate < today) {
                alert('Check-in date cannot be in the past.');
                return;
            }
            
            if (checkoutDate <= checkinDate) {
                alert('Check-out date must be after check-in date.');
                return;
            }
            
            // Store booking data in localStorage for room selection page
            const bookingData = {
                checkin: checkin,
                checkout: checkout,
                adults: adults,
                children: children
            };
            
            localStorage.setItem('bookingData', JSON.stringify(bookingData));
            
            // Redirect to accommodations page
            window.location.href = 'accommodations.html';
        });
    }
    
    // Set minimum date for date inputs to today
    const today = new Date().toISOString().split('T')[0];
    const checkinInput = document.getElementById('checkin');
    const checkoutInput = document.getElementById('checkout');
    
    if (checkinInput) {
        checkinInput.min = today;
        checkinInput.addEventListener('change', function() {
            if (checkoutInput) {
                checkoutInput.min = this.value;
            }
        });
    }
    
    // Header Scroll Effect
    let lastScrollTop = 0;
    const header = document.querySelector('.header');
    
    window.addEventListener('scroll', function() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > lastScrollTop && scrollTop > 100) {
            // Scrolling down
            header.style.transform = 'translateY(-100%)';
        } else {
            // Scrolling up
            header.style.transform = 'translateY(0)';
        }
        
        lastScrollTop = scrollTop;
    });
    
    // Room Card Hover Effects
    const roomCards = document.querySelectorAll('.room-card');
    roomCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
    
    // Lazy Loading for Images
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
    
    // Form Input Focus Effects
    const formInputs = document.querySelectorAll('input, select');
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (!this.value) {
                this.parentElement.classList.remove('focused');
            }
        });
    });
    
    // Loading Animation
    window.addEventListener('load', function() {
        document.body.classList.add('loaded');
    });
    
    // Contact Form Handling (if exists)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const name = formData.get('name');
            const email = formData.get('email');
            const message = formData.get('message');
            
            if (!name || !email || !message) {
                alert('Please fill in all fields.');
                return;
            }
            
            // Basic email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                alert('Please enter a valid email address.');
                return;
            }
            
            // Simulate form submission
            alert('Thank you for your message! We will get back to you soon.');
            this.reset();
        });
    }
    
    // Special Offers Animation
    const offerCards = document.querySelectorAll('.offer-card');
    const offerObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            }
        });
    }, { threshold: 0.1 });
    
    offerCards.forEach(card => {
        offerObserver.observe(card);
    });
    
    // Room Cards Animation
    const roomObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
            }
        });
    }, { threshold: 0.1 });
    
    roomCards.forEach(card => {
        roomObserver.observe(card);
    });
});

// Utility Functions
function formatCurrency(amount, currency = 'LKR') {
    return new Intl.NumberFormat('en-LK', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(date) {
    return new Intl.DateTimeFormat('en-LK', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(new Date(date));
}

// Booking System Functions
function calculateNights(checkin, checkout) {
    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);
    const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
}

function calculateTotal(roomPrice, nights, adults, children) {
    const basePrice = roomPrice * nights;
    const extraPersonCharge = (adults > 2 ? (adults - 2) * 1000 : 0);
    const childrenCharge = children * 500;
    return basePrice + extraPersonCharge + childrenCharge;
}

// Local Storage Functions
function saveBookingData(data) {
    localStorage.setItem('bookingData', JSON.stringify(data));
}

function getBookingData() {
    const data = localStorage.getItem('bookingData');
    return data ? JSON.parse(data) : null;
}

function clearBookingData() {
    localStorage.removeItem('bookingData');
}

// API Functions (for future integration)
async function checkAvailability(checkin, checkout, roomType) {
    // This would be replaced with actual API call
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                available: true,
                rooms: [
                    { id: 1, type: 'Single', price: 4500 },
                    { id: 2, type: 'Luxury Double', price: 6000 },
                    { id: 3, type: 'Deluxe Triple', price: 6500 }
                ]
            });
        }, 1000);
    });
}

async function createBooking(bookingData) {
    // This would be replaced with actual API call
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                bookingId: 'BK' + Date.now(),
                message: 'Booking created successfully'
            });
        }, 1000);
    });
}

// Error Handling
window.addEventListener('error', function(e) {
    console.error('JavaScript Error:', e.error);
    // You could send this to an error tracking service
});

// Performance Monitoring
window.addEventListener('load', function() {
    const loadTime = performance.now();
    console.log('Page load time:', loadTime + 'ms');
});

// Export functions for use in other scripts
window.YashRestInn = {
    formatCurrency,
    formatDate,
    calculateNights,
    calculateTotal,
    saveBookingData,
    getBookingData,
    clearBookingData,
    checkAvailability,
    createBooking
};
