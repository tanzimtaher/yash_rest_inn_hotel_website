// Dynamic Content Loader for Customer Website
// This loads content from the admin panel API

const API_BASE_URL = 'http://localhost:8080';

// Load homepage content dynamically
async function loadHomepageContent() {
    try {
        const response = await fetch(`${API_BASE_URL}/content/homepage`);
        if (!response.ok) throw new Error('Failed to load homepage content');
        
        const content = await response.json();
        
        // Update hero title
        const heroTitle = document.querySelector('.hero-title');
        if (heroTitle && content.heroTitle) {
            heroTitle.textContent = content.heroTitle;
        }
        
        // Update hero subtitle
        const heroSubtitle = document.querySelector('.hero-subtitle');
        if (heroSubtitle && content.heroSubtitle) {
            heroSubtitle.textContent = content.heroSubtitle;
        }
        
        // Update about text (if there's an about section)
        const aboutText = document.querySelector('.about-text');
        if (aboutText && content.aboutText) {
            aboutText.textContent = content.aboutText;
        }
        
        console.log('Homepage content loaded successfully');
    } catch (error) {
        console.error('Error loading homepage content:', error);
        // Fallback to static content - no need to show error to users
    }
}

// Load room content dynamically
async function loadRoomContent() {
    try {
        const response = await fetch(`${API_BASE_URL}/content/rooms`);
        if (!response.ok) throw new Error('Failed to load room content');
        
        const content = await response.json();
        
        // Update page title if it exists
        const pageTitle = document.querySelector('.page-title');
        if (pageTitle && content.pageTitle) {
            pageTitle.textContent = content.pageTitle;
        }
        
        // Update page description if it exists
        const pageDescription = document.querySelector('.page-description');
        if (pageDescription && content.pageDescription) {
            pageDescription.textContent = content.pageDescription;
        }
        
        console.log('Room content loaded successfully');
    } catch (error) {
        console.error('Error loading room content:', error);
    }
}

// Load facilities content dynamically
async function loadFacilitiesContent() {
    try {
        const response = await fetch(`${API_BASE_URL}/content/facilities`);
        if (!response.ok) throw new Error('Failed to load facilities content');
        
        const content = await response.json();
        
        // Update page title if it exists
        const pageTitle = document.querySelector('.page-title');
        if (pageTitle && content.pageTitle) {
            pageTitle.textContent = content.pageTitle;
        }
        
        // Update page description if it exists
        const pageDescription = document.querySelector('.page-description');
        if (pageDescription && content.pageDescription) {
            pageDescription.textContent = content.pageDescription;
        }
        
        console.log('Facilities content loaded successfully');
    } catch (error) {
        console.error('Error loading facilities content:', error);
    }
}

// Load gallery content dynamically
async function loadGalleryContent() {
    try {
        const response = await fetch(`${API_BASE_URL}/content/gallery`);
        if (!response.ok) throw new Error('Failed to load gallery content');
        
        const images = await response.json();
        
        // Update gallery images if gallery container exists
        const galleryContainer = document.querySelector('.gallery-grid');
        if (galleryContainer && Array.isArray(images)) {
            galleryContainer.innerHTML = images.map(image => `
                <div class="gallery-item">
                    <img src="${image.url}" alt="${image.title}" loading="lazy">
                    <div class="gallery-overlay">
                        <h4>${image.title}</h4>
                        <p>${image.description || ''}</p>
                    </div>
                </div>
            `).join('');
        }
        
        console.log('Gallery content loaded successfully');
    } catch (error) {
        console.error('Error loading gallery content:', error);
    }
}

// Auto-load content based on current page
function loadPageContent() {
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('index.html') || currentPage === '/' || currentPage.endsWith('/')) {
        loadHomepageContent();
    } else if (currentPage.includes('accommodations.html')) {
        loadRoomContent();
    } else if (currentPage.includes('facilities.html')) {
        loadFacilitiesContent();
    } else if (currentPage.includes('gallery.html')) {
        loadGalleryContent();
    }
}

// Initialize content loading when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    loadPageContent();
});

// Export functions for manual use
window.ContentLoader = {
    loadHomepageContent,
    loadRoomContent,
    loadFacilitiesContent,
    loadGalleryContent,
    loadPageContent
};
