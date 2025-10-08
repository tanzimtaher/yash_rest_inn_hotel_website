// Admin Panel JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
    loadDashboardData();
    setupEventListeners();
});

function initializeAdminPanel() {
    // Initialize navigation
    setupNavigation();
    
    // Initialize charts
    initializeCharts();
    
    // Load initial data
    loadBookings();
    loadGuests();
    loadGallery();
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.admin-section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all nav items and sections
            navLinks.forEach(l => l.parentElement.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Add active class to clicked nav item
            this.parentElement.classList.add('active');
            
            // Show corresponding section
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
        });
    });
}

function setupEventListeners() {
    // Booking form submissions
    setupBookingForms();
    
    // Room management
    setupRoomManagement();
    
    // Content management
    setupContentManagement();
    
    // Search functionality
    setupSearch();
}

function loadDashboardData() {
    // Load dashboard statistics
    updateDashboardStats();
    
    // Load recent bookings
    loadRecentBookings();
    
    // Initialize charts
    initializeCharts();
}

function updateDashboardStats() {
    // This would typically fetch data from an API
    const stats = {
        checkins: 3,
        checkouts: 2,
        occupancy: 85,
        revenue: 18500
    };
    
    // Update stat cards
    document.querySelector('.stat-card:nth-child(1) .stat-number').textContent = stats.checkins;
    document.querySelector('.stat-card:nth-child(2) .stat-number').textContent = stats.checkouts;
    document.querySelector('.stat-card:nth-child(3) .stat-number').textContent = stats.occupancy + '%';
    document.querySelector('.stat-card:nth-child(4) .stat-number').textContent = 'LKR ' + stats.revenue.toLocaleString();
}

function loadRecentBookings() {
    // This would typically fetch data from an API
    const bookings = [
        {
            id: 'BK001',
            guest: 'John Smith',
            room: 'Luxury Double',
            checkin: '2024-01-15',
            checkout: '2024-01-17',
            status: 'confirmed'
        },
        {
            id: 'BK002',
            guest: 'Sarah Johnson',
            room: 'Single Room',
            checkin: '2024-01-16',
            checkout: '2024-01-18',
            status: 'pending'
        },
        {
            id: 'BK003',
            guest: 'Mike Wilson',
            room: 'Deluxe Triple',
            checkin: '2024-01-17',
            checkout: '2024-01-19',
            status: 'checked-in'
        }
    ];
    
    // Update bookings table
    const tbody = document.querySelector('#bookingsTableBody');
    if (tbody) {
        tbody.innerHTML = bookings.map(booking => `
            <tr>
                <td>${booking.id}</td>
                <td>${booking.guest}</td>
                <td>${booking.room}</td>
                <td>${booking.checkin}</td>
                <td>${booking.checkout}</td>
                <td><span class="status ${booking.status}">${booking.status.charAt(0).toUpperCase() + booking.status.slice(1).replace('-', ' ')}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="viewBooking('${booking.id}')">View</button>
                    <button class="btn btn-sm btn-secondary" onclick="editBooking('${booking.id}')">Edit</button>
                </td>
            </tr>
        `).join('');
    }
}

function initializeCharts() {
    // Revenue Chart
    const revenueCtx = document.getElementById('revenueChart');
    if (revenueCtx) {
        new Chart(revenueCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Revenue (LKR)',
                    data: [12000, 15000, 18000, 16000, 20000, 22000, 18500],
                    borderColor: '#2c5530',
                    backgroundColor: 'rgba(44, 85, 48, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
    
    // Occupancy Chart
    const occupancyCtx = document.getElementById('occupancyChart');
    if (occupancyCtx) {
        new Chart(occupancyCtx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Occupancy %',
                    data: [70, 80, 85, 75, 90, 95, 85],
                    backgroundColor: '#4a7c59',
                    borderColor: '#2c5530',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }
}

function loadBookings() {
    // This would typically fetch data from an API
    const bookings = [
        {
            id: 'BK001',
            guest: 'John Smith',
            email: 'john@example.com',
            phone: '+94 77 123 4567',
            room: 'Luxury Double',
            checkin: '2024-01-15',
            checkout: '2024-01-17',
            nights: 2,
            amount: 12000,
            status: 'confirmed'
        },
        {
            id: 'BK002',
            guest: 'Sarah Johnson',
            email: 'sarah@example.com',
            phone: '+94 77 234 5678',
            room: 'Single Room',
            checkin: '2024-01-16',
            checkout: '2024-01-18',
            nights: 2,
            amount: 8000,
            status: 'pending'
        }
    ];
    
    const tbody = document.querySelector('#bookingsTableBody');
    if (tbody) {
        tbody.innerHTML = bookings.map(booking => `
            <tr>
                <td>${booking.id}</td>
                <td>${booking.guest}</td>
                <td>${booking.email}</td>
                <td>${booking.phone}</td>
                <td>${booking.room}</td>
                <td>${booking.checkin}</td>
                <td>${booking.checkout}</td>
                <td>${booking.nights}</td>
                <td>LKR ${booking.amount.toLocaleString()}</td>
                <td><span class="status ${booking.status}">${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="viewBooking('${booking.id}')">View</button>
                    <button class="btn btn-sm btn-secondary" onclick="editBooking('${booking.id}')">Edit</button>
                </td>
            </tr>
        `).join('');
    }
}

function loadGuests() {
    // This would typically fetch data from an API
    const guests = [
        {
            id: 'G001',
            name: 'John Smith',
            email: 'john@example.com',
            phone: '+94 77 123 4567',
            bookings: 3,
            lastVisit: '2024-01-15',
            status: 'active'
        },
        {
            id: 'G002',
            name: 'Sarah Johnson',
            email: 'sarah@example.com',
            phone: '+94 77 234 5678',
            bookings: 1,
            lastVisit: '2024-01-16',
            status: 'active'
        }
    ];
    
    const tbody = document.querySelector('#guestsTableBody');
    if (tbody) {
        tbody.innerHTML = guests.map(guest => `
            <tr>
                <td>${guest.id}</td>
                <td>${guest.name}</td>
                <td>${guest.email}</td>
                <td>${guest.phone}</td>
                <td>${guest.bookings}</td>
                <td>${guest.lastVisit}</td>
                <td><span class="status ${guest.status}">${guest.status.charAt(0).toUpperCase() + guest.status.slice(1)}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="viewGuest('${guest.id}')">View</button>
                    <button class="btn btn-sm btn-secondary" onclick="editGuest('${guest.id}')">Edit</button>
                </td>
            </tr>
        `).join('');
    }
}

function loadGallery() {
    // This would typically fetch data from an API
    const images = [
        { id: 1, url: 'assets/images/room1.jpg', title: 'Single Room' },
        { id: 2, url: 'assets/images/room2.jpg', title: 'Luxury Double Room' },
        { id: 3, url: 'assets/images/room3.jpg', title: 'Deluxe Triple Room' }
    ];
    
    const galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid) {
        galleryGrid.innerHTML = images.map(image => `
            <div class="gallery-item">
                <img src="${image.url}" alt="${image.title}">
                <div class="gallery-item-overlay">
                    <button onclick="editImage(${image.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteImage(${image.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
}

function setupBookingForms() {
    // Add event listeners for booking-related forms
    const bookingForms = document.querySelectorAll('form[id*="booking"]');
    bookingForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleBookingSubmission(this);
        });
    });
}

function setupRoomManagement() {
    // Add event listeners for room management
    const roomButtons = document.querySelectorAll('[onclick*="Room"]');
    roomButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Handle room management actions
        });
    });
}

function setupContentManagement() {
    // Add event listeners for content management
    const contentForms = document.querySelectorAll('#content form');
    contentForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            handleContentSubmission(this);
        });
    });
}

function setupSearch() {
    // Add event listeners for search functionality
    const searchInputs = document.querySelectorAll('input[type="search"], input[id*="Search"]');
    searchInputs.forEach(input => {
        input.addEventListener('input', function() {
            handleSearch(this.value);
        });
    });
}

// Booking Management Functions
function filterBookings() {
    const startDate = document.getElementById('bookingStartDate').value;
    const endDate = document.getElementById('bookingEndDate').value;
    const status = document.getElementById('bookingStatus').value;
    const roomType = document.getElementById('bookingRoomType').value;
    
    // This would typically make an API call with filters
    console.log('Filtering bookings:', { startDate, endDate, status, roomType });
    
    // For now, just reload the bookings
    loadBookings();
}

function viewBooking(bookingId) {
    // This would typically open a modal or navigate to booking details
    console.log('Viewing booking:', bookingId);
    alert(`Viewing booking ${bookingId}`);
}

function editBooking(bookingId) {
    // This would typically open an edit modal
    console.log('Editing booking:', bookingId);
    alert(`Editing booking ${bookingId}`);
}

// Room Management Functions
function openRoomModal() {
    const modal = document.getElementById('roomModal');
    modal.style.display = 'block';
}

function closeRoomModal() {
    const modal = document.getElementById('roomModal');
    modal.style.display = 'none';
}

function editRoomType(roomType) {
    // This would typically open the room modal with pre-filled data
    console.log('Editing room type:', roomType);
    openRoomModal();
}

function deleteRoomType(roomType) {
    if (confirm(`Are you sure you want to delete ${roomType} room type?`)) {
        console.log('Deleting room type:', roomType);
        // This would typically make an API call to delete the room type
    }
}

function saveRoom() {
    const form = document.getElementById('roomForm');
    const formData = new FormData(form);
    
    const roomData = {
        type: formData.get('roomType'),
        description: formData.get('roomDescription'),
        acPrice: formData.get('acPrice'),
        nonAcPrice: formData.get('nonAcPrice'),
        maxAdults: formData.get('maxAdults'),
        maxChildren: formData.get('maxChildren'),
        amenities: Array.from(document.querySelectorAll('.amenities-checkboxes input:checked')).map(cb => cb.value)
    };
    
    console.log('Saving room:', roomData);
    
    // This would typically make an API call to save the room
    closeRoomModal();
    alert('Room saved successfully!');
}

// Guest Management Functions
function searchGuests() {
    const searchTerm = document.getElementById('guestSearch').value;
    console.log('Searching guests:', searchTerm);
    
    // This would typically make an API call to search guests
    loadGuests(); // For now, just reload
}

function viewGuest(guestId) {
    console.log('Viewing guest:', guestId);
    alert(`Viewing guest ${guestId}`);
}

function editGuest(guestId) {
    console.log('Editing guest:', guestId);
    alert(`Editing guest ${guestId}`);
}

// Content Management Functions
function showContentTab(tabName) {
    // Hide all content tabs
    const tabs = document.querySelectorAll('.content-tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Remove active class from all tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName + '-content');
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

function saveContent(contentType) {
    console.log('Saving content:', contentType);
    
    // This would typically make an API call to save content
    alert('Content saved successfully!');
}

function uploadImages() {
    const fileInput = document.getElementById('galleryUpload');
    const files = fileInput.files;
    
    if (files.length === 0) {
        alert('Please select images to upload');
        return;
    }
    
    console.log('Uploading images:', files);
    
    // This would typically make an API call to upload images
    alert(`${files.length} images uploaded successfully!`);
    
    // Clear the file input
    fileInput.value = '';
}

function editImage(imageId) {
    console.log('Editing image:', imageId);
    alert(`Editing image ${imageId}`);
}

function deleteImage(imageId) {
    if (confirm('Are you sure you want to delete this image?')) {
        console.log('Deleting image:', imageId);
        // This would typically make an API call to delete the image
        alert('Image deleted successfully!');
    }
}

// Utility Functions
function handleBookingSubmission(form) {
    const formData = new FormData(form);
    console.log('Booking submission:', Object.fromEntries(formData));
    
    // This would typically make an API call to create/update booking
    alert('Booking saved successfully!');
}

function handleContentSubmission(form) {
    const formData = new FormData(form);
    console.log('Content submission:', Object.fromEntries(formData));
    
    // This would typically make an API call to save content
    alert('Content saved successfully!');
}

function handleSearch(searchTerm) {
    console.log('Searching:', searchTerm);
    
    // This would typically make an API call to search
    // For now, just filter the current data
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('roomModal');
    if (event.target === modal) {
        closeRoomModal();
    }
});

// Export functions for global access
window.AdminFunctions = {
    filterBookings,
    viewBooking,
    editBooking,
    openRoomModal,
    closeRoomModal,
    editRoomType,
    deleteRoomType,
    saveRoom,
    searchGuests,
    viewGuest,
    editGuest,
    showContentTab,
    saveContent,
    uploadImages,
    editImage,
    deleteImage
};
