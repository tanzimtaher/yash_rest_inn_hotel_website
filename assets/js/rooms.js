// Room-specific JavaScript functionality

document.addEventListener('DOMContentLoaded', function() {
    // Initialize room page functionality
    initializeRoomPage();
    
    // Set up booking forms
    setupBookingForms();
    
    // Initialize image galleries
    initializeImageGalleries();
    
    // Set up date restrictions
    setupDateRestrictions();
});

function initializeRoomPage() {
    // Add loading animation to room cards
    const roomCards = document.querySelectorAll('.room-detail-card');
    roomCards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.2}s`;
    });
}

function setupBookingForms() {
    // Single room booking form
    const singleForm = document.querySelector('#singleCheckin').closest('form');
    if (singleForm) {
        singleForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRoomBooking('single', this);
        });
    }
    
    // Double room booking form
    const doubleForm = document.querySelector('#doubleCheckin').closest('form');
    if (doubleForm) {
        doubleForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRoomBooking('double', this);
        });
    }
    
    // Triple room booking form
    const tripleForm = document.querySelector('#tripleCheckin').closest('form');
    if (tripleForm) {
        tripleForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRoomBooking('triple', this);
        });
    }
}

function handleRoomBooking(roomType, form) {
    const formData = new FormData(form);
    const checkin = formData.get('checkin');
    const checkout = formData.get('checkout');
    const roomTypeSelection = formData.get('roomType');
    const guests = formData.get('guests');
    
    // Validate dates
    if (!validateDates(checkin, checkout)) {
        return;
    }
    
    // Show loading state
    const bookingWidget = form.closest('.booking-widget');
    bookingWidget.classList.add('loading');
    
    // Simulate availability check
    setTimeout(() => {
        bookingWidget.classList.remove('loading');
        
        // Store booking data
        const bookingData = {
            roomType: roomType,
            checkin: checkin,
            checkout: checkout,
            roomTypeSelection: roomTypeSelection,
            guests: guests,
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('currentBooking', JSON.stringify(bookingData));
        
        // Redirect to booking confirmation
        window.location.href = 'booking.html';
    }, 1500);
}

function validateDates(checkin, checkout) {
    if (!checkin || !checkout) {
        alert('Please select both check-in and check-out dates.');
        return false;
    }
    
    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (checkinDate < today) {
        alert('Check-in date cannot be in the past.');
        return false;
    }
    
    if (checkoutDate <= checkinDate) {
        alert('Check-out date must be after check-in date.');
        return false;
    }
    
    return true;
}

function initializeImageGalleries() {
    // Set up thumbnail click handlers for each room
    const rooms = ['single', 'double', 'triple'];
    
    rooms.forEach(room => {
        const thumbnails = document.querySelectorAll(`[onclick*="${room}MainImage"]`);
        thumbnails.forEach(thumbnail => {
            thumbnail.addEventListener('click', function() {
                // Remove active class from all thumbnails for this room
                const allThumbnails = document.querySelectorAll(`[onclick*="${room}MainImage"]`);
                allThumbnails.forEach(thumb => thumb.classList.remove('active'));
                
                // Add active class to clicked thumbnail
                this.classList.add('active');
            });
        });
    });
}

function changeImage(mainImageId, newSrc) {
    const mainImage = document.getElementById(mainImageId);
    if (mainImage) {
        // Add fade effect
        mainImage.style.opacity = '0.5';
        
        setTimeout(() => {
            mainImage.src = newSrc;
            mainImage.style.opacity = '1';
        }, 150);
    }
}

function setupDateRestrictions() {
    const today = new Date().toISOString().split('T')[0];
    
    // Set minimum date for all date inputs
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        input.min = today;
        
        // Add change event listener to update checkout date minimum
        if (input.id.includes('Checkin')) {
            input.addEventListener('change', function() {
                const checkoutInput = document.getElementById(input.id.replace('Checkin', 'Checkout'));
                if (checkoutInput) {
                    const nextDay = new Date(this.value);
                    nextDay.setDate(nextDay.getDate() + 1);
                    checkoutInput.min = nextDay.toISOString().split('T')[0];
                }
            });
        }
    });
}

// Room availability checking
async function checkRoomAvailability(roomType, checkin, checkout) {
    // This would be replaced with actual API call
    return new Promise((resolve) => {
        setTimeout(() => {
            // Simulate availability check
            const isAvailable = Math.random() > 0.3; // 70% chance of availability
            resolve({
                available: isAvailable,
                rooms: isAvailable ? [
                    { id: 1, type: roomType, price: getRoomPrice(roomType) }
                ] : []
            });
        }, 1000);
    });
}

function getRoomPrice(roomType) {
    const prices = {
        'single': { ac: 4500, nonAc: 4000 },
        'double': { ac: 6000, nonAc: 5500 },
        'triple': { ac: 6500, nonAc: 6000 }
    };
    
    return prices[roomType] || { ac: 0, nonAc: 0 };
}

// Room comparison functionality
function compareRooms() {
    const selectedRooms = [];
    const checkboxes = document.querySelectorAll('input[name="compareRooms"]:checked');
    
    checkboxes.forEach(checkbox => {
        const roomCard = checkbox.closest('.room-detail-card');
        const roomData = {
            type: roomCard.querySelector('h3').textContent,
            price: roomCard.querySelector('.price-amount').textContent,
            amenities: Array.from(roomCard.querySelectorAll('.amenity-item')).map(item => item.textContent.trim())
        };
        selectedRooms.push(roomData);
    });
    
    if (selectedRooms.length < 2) {
        alert('Please select at least 2 rooms to compare.');
        return;
    }
    
    // Store comparison data and redirect to comparison page
    localStorage.setItem('roomComparison', JSON.stringify(selectedRooms));
    window.location.href = 'room-comparison.html';
}

// Room filtering functionality
function filterRooms(criteria) {
    const roomCards = document.querySelectorAll('.room-detail-card');
    
    roomCards.forEach(card => {
        let showCard = true;
        
        // Filter by price range
        if (criteria.maxPrice) {
            const priceText = card.querySelector('.price-amount').textContent;
            const price = parseInt(priceText.replace(/[^\d]/g, ''));
            if (price > criteria.maxPrice) {
                showCard = false;
            }
        }
        
        // Filter by amenities
        if (criteria.amenities && criteria.amenities.length > 0) {
            const cardAmenities = Array.from(card.querySelectorAll('.amenity-item')).map(item => item.textContent.trim());
            const hasRequiredAmenities = criteria.amenities.every(amenity => 
                cardAmenities.some(cardAmenity => cardAmenity.toLowerCase().includes(amenity.toLowerCase()))
            );
            if (!hasRequiredAmenities) {
                showCard = false;
            }
        }
        
        // Show/hide card
        card.style.display = showCard ? 'grid' : 'none';
    });
}

// Room search functionality
function searchRooms(query) {
    const roomCards = document.querySelectorAll('.room-detail-card');
    const searchTerm = query.toLowerCase();
    
    roomCards.forEach(card => {
        const roomTitle = card.querySelector('h3').textContent.toLowerCase();
        const roomDescription = card.querySelector('.room-description p').textContent.toLowerCase();
        const amenities = Array.from(card.querySelectorAll('.amenity-item')).map(item => item.textContent.toLowerCase()).join(' ');
        
        const matches = roomTitle.includes(searchTerm) || 
                       roomDescription.includes(searchTerm) || 
                       amenities.includes(searchTerm);
        
        card.style.display = matches ? 'grid' : 'none';
    });
}

// Export functions for global access
window.RoomFunctions = {
    changeImage,
    checkRoomAvailability,
    compareRooms,
    filterRooms,
    searchRooms,
    handleRoomBooking
};
