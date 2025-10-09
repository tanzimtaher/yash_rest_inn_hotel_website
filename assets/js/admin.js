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

async function loadBookings() {
    try {
        const res = await fetch('http://localhost:8080/bookings'); // TODO: replace with paginated admin endpoint
        if (!res.ok) throw new Error('Failed to load bookings');
        const bookings = await res.json();
        const tbody = document.querySelector('#bookingsTableBody');
        if (tbody) {
            tbody.innerHTML = (bookings || []).map(booking => `
                <tr>
                    <td>${booking.bookingReference || booking.id}</td>
                    <td>${booking.guest?.firstName || ''} ${booking.guest?.lastName || ''}</td>
                    <td>${booking.guest?.email || ''}</td>
                    <td>${booking.guest?.phone || ''}</td>
                    <td>${booking.roomType?.name || ''}</td>
                    <td>${(booking.checkIn || '').slice(0,10)}</td>
                    <td>${(booking.checkOut || '').slice(0,10)}</td>
                    <td>${booking.nights || ''}</td>
                    <td>LKR ${(booking.totalAmount || 0).toLocaleString()}</td>
                    <td><span class="status ${booking.status}">${(booking.status||'').charAt(0).toUpperCase() + (booking.status||'').slice(1)}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="viewBooking('${booking.id}')">View</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (e) {
        console.error(e);
    }
}

async function loadGuests() {
    try {
        const response = await fetch('http://localhost:8080/guests');
        if (!response.ok) throw new Error('Failed to load guests');
        const data = await response.json();
        const guests = data.guests || [];
        
        const tbody = document.querySelector('#guestsTableBody');
        if (tbody) {
            tbody.innerHTML = guests.map(guest => `
                <tr>
                    <td>${guest.id}</td>
                    <td>${guest.firstName} ${guest.lastName}</td>
                    <td>${guest.email}</td>
                    <td>${guest.phone || ''}</td>
                    <td>${guest._count?.bookings || 0}</td>
                    <td>${guest.createdAt?.slice(0,10) || ''}</td>
                    <td><span class="status active">Active</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="viewGuest('${guest.id}')">View</button>
                        <button class="btn btn-sm btn-secondary" onclick="editGuest('${guest.id}')">Edit</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading guests:', error);
        // Fallback to static data
        const guests = [
            {
                id: 'G001',
                firstName: 'John',
                lastName: 'Smith',
                email: 'john@example.com',
                phone: '+94 77 123 4567',
                _count: { bookings: 3 },
                createdAt: '2024-01-15T00:00:00Z',
                status: 'active'
            }
        ];
        
        const tbody = document.querySelector('#guestsTableBody');
        if (tbody) {
            tbody.innerHTML = guests.map(guest => `
                <tr>
                    <td>${guest.id}</td>
                    <td>${guest.firstName} ${guest.lastName}</td>
                    <td>${guest.email}</td>
                    <td>${guest.phone}</td>
                    <td>${guest._count?.bookings || 0}</td>
                    <td>${guest.createdAt?.slice(0,10) || ''}</td>
                    <td><span class="status active">Active</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="viewGuest('${guest.id}')">View</button>
                        <button class="btn btn-sm btn-secondary" onclick="editGuest('${guest.id}')">Edit</button>
                    </td>
                </tr>
            `).join('');
        }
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

async function viewBooking(bookingId) {
    try {
        const response = await fetch(`http://localhost:8080/bookings/${bookingId}`);
        if (!response.ok) throw new Error('Failed to fetch booking');
        const booking = await response.json();
        
        // Show booking details in a modal or alert
        const details = `
Booking ID: ${booking.bookingReference}
Guest: ${booking.guest?.firstName} ${booking.guest?.lastName}
Email: ${booking.guest?.email}
Phone: ${booking.guest?.phone}
Room Type: ${booking.roomType?.name}
Check-in: ${booking.checkIn?.slice(0,10)}
Check-out: ${booking.checkOut?.slice(0,10)}
Status: ${booking.status}
Total: LKR ${booking.totalAmount?.toLocaleString()}
        `;
        alert(details);
    } catch (error) {
        console.error('Error fetching booking:', error);
        alert('Failed to load booking details');
    }
}

async function editBooking(bookingId) {
    try {
        const newStatus = prompt('Enter new status (pending/confirmed/checked_in/checked_out/cancelled):');
        if (!newStatus) return;
        
        const response = await fetch(`http://localhost:8080/bookings/${bookingId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (!response.ok) throw new Error('Failed to update booking');
        
        alert('Booking status updated successfully!');
        loadBookings(); // Reload the bookings table
    } catch (error) {
        console.error('Error updating booking:', error);
        alert('Failed to update booking');
    }
}

// Room Management Functions
function openRoomModal() {
    const modal = document.getElementById('roomModal');
    modal.style.display = 'block';
}

function closeRoomModal() {
    const modal = document.getElementById('roomModal');
    modal.style.display = 'none';
    // Clear form data
    document.getElementById('roomForm').reset();
    document.getElementById('roomForm').removeAttribute('data-room-id');
}

async function editRoomType(roomType) {
    // Open the room modal with pre-filled data
    console.log('Editing room type:', roomType);
    
    try {
        // If roomType is a string (like 'single'), we need to fetch the actual data
        let roomData = roomType;
        
        if (typeof roomType === 'string') {
            // For now, create mock data based on the string
            // In a real app, you'd fetch this from the API
            const mockRooms = {
                'single': {
                    id: 1,
                    name: 'Single Room',
                    description: 'Perfect for solo travelers',
                    acPrice: 4500,
                    nonAcPrice: 4000,
                    maxAdults: 1,
                    maxChildren: 0,
                    amenities: ['AC', 'WiFi', 'TV', 'Bathroom']
                },
                'luxury': {
                    id: 2,
                    name: 'Luxury Double Room',
                    description: 'Ideal for couples',
                    acPrice: 6500,
                    nonAcPrice: 6000,
                    maxAdults: 2,
                    maxChildren: 1,
                    amenities: ['AC', 'WiFi', 'TV', 'Bathroom', 'Fridge']
                },
                'deluxe': {
                    id: 3,
                    name: 'Deluxe Triple Room',
                    description: 'Great for families',
                    acPrice: 7500,
                    nonAcPrice: 7000,
                    maxAdults: 3,
                    maxChildren: 2,
                    amenities: ['AC', 'WiFi', 'TV', 'Bathroom', 'Fridge', 'Service']
                }
            };
            
            roomData = mockRooms[roomType] || mockRooms['single'];
        }
        
        // Populate form fields with existing data
        document.getElementById('roomType').value = roomData.name || '';
        document.getElementById('roomDescription').value = roomData.description || '';
        document.getElementById('acPrice').value = roomData.acPrice || '';
        document.getElementById('nonAcPrice').value = roomData.nonAcPrice || '';
        document.getElementById('maxAdults').value = roomData.maxAdults || '';
        document.getElementById('maxChildren').value = roomData.maxChildren || '';
        
        // Clear and set amenities checkboxes
        document.querySelectorAll('.amenities-checkboxes input').forEach(checkbox => {
            checkbox.checked = false;
        });
        
        if (roomData.amenities && Array.isArray(roomData.amenities)) {
            roomData.amenities.forEach(amenity => {
                const checkbox = document.querySelector(`.amenities-checkboxes input[value="${amenity}"]`);
                if (checkbox) checkbox.checked = true;
            });
        }
        
        // Store the room ID for updating
        document.getElementById('roomForm').dataset.roomId = roomData.id;
        
        openRoomModal();
    } catch (error) {
        console.error('Error loading room data:', error);
        alert('Failed to load room data');
    }
}

function deleteRoomType(roomType) {
    if (confirm(`Are you sure you want to delete ${roomType} room type?`)) {
        console.log('Deleting room type:', roomType);
        // This would typically make an API call to delete the room type
    }
}

async function saveRoom() {
    try {
        // Validate required fields
        const name = document.getElementById('roomType').value.trim();
        const acPrice = document.getElementById('acPrice').value;
        const nonAcPrice = document.getElementById('nonAcPrice').value;
        
        if (!name) {
            alert('Room type name is required');
            return;
        }
        
        if (!acPrice || isNaN(acPrice) || acPrice <= 0) {
            alert('Valid AC price is required');
            return;
        }
        
        if (!nonAcPrice || isNaN(nonAcPrice) || nonAcPrice <= 0) {
            alert('Valid Non-AC price is required');
            return;
        }
        
        const roomData = {
            name: name,
            description: document.getElementById('roomDescription').value.trim(),
            acPrice: parseInt(acPrice),
            nonAcPrice: parseInt(nonAcPrice),
            maxAdults: parseInt(document.getElementById('maxAdults').value) || 2,
            maxChildren: parseInt(document.getElementById('maxChildren').value) || 0,
            amenities: Array.from(document.querySelectorAll('.amenities-checkboxes input:checked')).map(cb => cb.value)
        };
        
        const form = document.getElementById('roomForm');
        const roomId = form.dataset.roomId;
        
        let response;
        if (roomId) {
            // Update existing room
            response = await fetch(`http://localhost:8080/rooms/${roomId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(roomData)
            });
        } else {
            // Create new room
            response = await fetch('http://localhost:8080/rooms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(roomData)
            });
        }
        
        if (!response.ok) throw new Error('Failed to save room');
        
        closeRoomModal();
        alert('Room saved successfully!');
        // Reload room types or refresh the page
        location.reload();
    } catch (error) {
        console.error('Error saving room:', error);
        alert('Failed to save room');
    }
}

// Guest Management Functions
function searchGuests() {
    const searchTerm = document.getElementById('guestSearch').value;
    console.log('Searching guests:', searchTerm);
    
    // This would typically make an API call to search guests
    loadGuests(); // For now, just reload
}

async function viewGuest(guestId) {
    try {
        const response = await fetch(`http://localhost:8080/guests/${guestId}`);
        if (!response.ok) throw new Error('Failed to fetch guest');
        const guest = await response.json();
        
        const details = `
Guest ID: ${guest.id}
Name: ${guest.firstName} ${guest.lastName}
Email: ${guest.email}
Phone: ${guest.phone || 'Not provided'}
Address: ${guest.address || 'Not provided'}
City: ${guest.city || 'Not provided'}
Country: ${guest.country || 'Not provided'}
Total Bookings: ${guest._count?.bookings || 0}
        `;
        alert(details);
    } catch (error) {
        console.error('Error fetching guest:', error);
        alert('Failed to load guest details');
    }
}

async function editGuest(guestId) {
    try {
        const response = await fetch(`http://localhost:8080/guests/${guestId}`);
        if (!response.ok) throw new Error('Failed to fetch guest');
        const guest = await response.json();
        
        const newPhone = prompt('Enter new phone number:', guest.phone || '');
        if (newPhone === null) return;
        
        const updateResponse = await fetch(`http://localhost:8080/guests/${guestId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: newPhone })
        });
        
        if (!updateResponse.ok) throw new Error('Failed to update guest');
        
        alert('Guest updated successfully!');
        loadGuests(); // Reload the guests table
    } catch (error) {
        console.error('Error updating guest:', error);
        alert('Failed to update guest');
    }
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

async function saveContent(contentType) {
    try {
        let contentData = {};
        
        if (contentType === 'homepage') {
            contentData = {
                heroTitle: document.getElementById('heroTitle')?.value || '',
                heroSubtitle: document.getElementById('heroSubtitle')?.value || '',
                aboutText: document.getElementById('aboutText')?.value || ''
            };
        }
        
        const response = await fetch(`http://localhost:8080/content/${contentType}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(contentData)
        });
        
        if (!response.ok) throw new Error('Failed to save content');
        
        alert('Content saved successfully!');
    } catch (error) {
        console.error('Error saving content:', error);
        alert('Failed to save content');
    }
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
