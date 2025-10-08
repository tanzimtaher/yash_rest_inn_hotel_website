// Booking System JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeBooking();
    loadBookingData();
    setupBookingForms();
});

function initializeBooking() {
    // Initialize booking system
    setupProgressSteps();
    setupFormValidation();
    setupPaymentMethods();
}

function loadBookingData() {
    // Load booking data from localStorage or URL parameters
    const bookingData = localStorage.getItem('bookingData');
    if (bookingData) {
        const data = JSON.parse(bookingData);
        populateBookingSummary(data);
        populateGuestForm(data);
    }
}

function populateBookingSummary(data) {
    // Update booking summary with loaded data
    document.getElementById('summaryRoomType').textContent = data.roomType || 'Luxury Double Room';
    document.getElementById('summaryCheckin').textContent = data.checkin || '2024-01-15';
    document.getElementById('summaryCheckout').textContent = data.checkout || '2024-01-17';
    document.getElementById('summaryNights').textContent = calculateNights(data.checkin, data.checkout);
    document.getElementById('summaryGuests').textContent = `${data.adults} Adults, ${data.children} Children`;
    
    // Calculate and display pricing
    const roomPricing = getRoomPricing(data.roomType);
    const totalAmount = calculateTotalAmount(roomPricing, data.nights, data.adults, data.children);
    
    document.getElementById('summaryRate').textContent = `${roomPricing.toLocaleString()} LKR / night`;
    document.getElementById('summaryTotal').textContent = `${totalAmount.toLocaleString()} LKR`;
}

function populateGuestForm(data) {
    // Pre-fill guest form if data exists
    if (data.guestInfo) {
        document.getElementById('firstName').value = data.guestInfo.firstName || '';
        document.getElementById('lastName').value = data.guestInfo.lastName || '';
        document.getElementById('email').value = data.guestInfo.email || '';
        document.getElementById('phone').value = data.guestInfo.phone || '';
        document.getElementById('address').value = data.guestInfo.address || '';
        document.getElementById('nationality').value = data.guestInfo.nationality || '';
        document.getElementById('idType').value = data.guestInfo.idType || '';
        document.getElementById('idNumber').value = data.guestInfo.idNumber || '';
        document.getElementById('specialRequests').value = data.guestInfo.specialRequests || '';
    }
}

function setupProgressSteps() {
    // Mark current step as active
    const currentStep = 3; // Payment step
    const steps = document.querySelectorAll('.step');
    
    steps.forEach((step, index) => {
        if (index < currentStep) {
            step.classList.add('completed');
        } else if (index === currentStep - 1) {
            step.classList.add('active');
        }
    });
}

function setupFormValidation() {
    // Setup form validation for guest form
    const guestForm = document.getElementById('guestForm');
    if (guestForm) {
        guestForm.addEventListener('submit', handleGuestFormSubmission);
    }
    
    // Setup form validation for payment form
    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
        paymentForm.addEventListener('submit', handlePaymentFormSubmission);
    }
    
    // Setup real-time validation
    setupRealTimeValidation();
}

function setupRealTimeValidation() {
    const inputs = document.querySelectorAll('input[required], select[required], textarea[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    const fieldName = field.name;
    
    let isValid = true;
    let errorMessage = '';
    
    // Required field validation
    if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMessage = `${getFieldLabel(fieldName)} is required`;
    }
    
    // Email validation
    if (fieldName === 'email' && value) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            isValid = false;
            errorMessage = 'Please enter a valid email address';
        }
    }
    
    // Phone validation
    if (fieldName === 'phone' && value) {
        const phoneRegex = /^(\+94|0)?[0-9]{9}$/;
        if (!phoneRegex.test(value.replace(/\D/g, ''))) {
            isValid = false;
            errorMessage = 'Please enter a valid phone number';
        }
    }
    
    // Update field state
    updateFieldState(field, isValid, errorMessage);
    
    return isValid;
}

function clearFieldError(event) {
    const field = event.target;
    updateFieldState(field, true, '');
}

function updateFieldState(field, isValid, errorMessage) {
    const formGroup = field.closest('.form-group');
    
    if (isValid) {
        formGroup.classList.remove('error');
        formGroup.classList.add('success');
        removeErrorMessage(formGroup);
    } else {
        formGroup.classList.remove('success');
        formGroup.classList.add('error');
        showErrorMessage(formGroup, errorMessage);
    }
}

function showErrorMessage(formGroup, message) {
    removeErrorMessage(formGroup);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    
    formGroup.appendChild(errorDiv);
}

function removeErrorMessage(formGroup) {
    const existingError = formGroup.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
}

function getFieldLabel(fieldName) {
    const labels = {
        firstName: 'First Name',
        lastName: 'Last Name',
        email: 'Email Address',
        phone: 'Phone Number',
        address: 'Address',
        nationality: 'Nationality',
        idType: 'ID Type',
        idNumber: 'ID Number'
    };
    
    return labels[fieldName] || fieldName;
}

function setupPaymentMethods() {
    // Setup payment method selection
    const paymentMethods = document.querySelectorAll('input[name="payment_method"]');
    paymentMethods.forEach(method => {
        method.addEventListener('change', handlePaymentMethodChange);
    });
    
    // Setup payment field formatting
    setupPaymentFieldFormatting();
}

function handlePaymentMethodChange(event) {
    const selectedMethod = event.target.value;
    
    // Hide all payment fields
    const paymentFields = document.querySelectorAll('.payment-field');
    paymentFields.forEach(field => {
        field.style.display = 'none';
    });
    
    // Show selected payment field
    const selectedField = document.querySelector(`[data-method="${selectedMethod}"]`);
    if (selectedField) {
        selectedField.style.display = 'block';
    }
    
    // Update payment form based on method
    updatePaymentForm(selectedMethod);
}

function setupPaymentFieldFormatting() {
    // Card number formatting
    const cardNumberInput = document.querySelector('input[name="card_number"]');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', formatCardNumber);
    }
    
    // Expiry date formatting
    const expiryInput = document.querySelector('input[name="expiry_date"]');
    if (expiryInput) {
        expiryInput.addEventListener('input', formatExpiryDate);
    }
    
    // CVV formatting
    const cvvInput = document.querySelector('input[name="cvv"]');
    if (cvvInput) {
        cvvInput.addEventListener('input', formatCVV);
    }
    
    // Phone number formatting
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', formatPhoneNumber);
    });
}

function formatCardNumber(event) {
    let value = event.target.value.replace(/\D/g, '');
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    event.target.value = value;
}

function formatExpiryDate(event) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    event.target.value = value;
}

function formatCVV(event) {
    let value = event.target.value.replace(/\D/g, '');
    event.target.value = value;
}

function formatPhoneNumber(event) {
    let value = event.target.value.replace(/\D/g, '');
    if (value.startsWith('94')) {
        value = '+' + value;
    } else if (value.startsWith('0')) {
        value = '+94' + value.substring(1);
    } else if (!value.startsWith('+94')) {
        value = '+94' + value;
    }
    event.target.value = value;
}

function updatePaymentForm(method) {
    // Update payment form based on selected method
    const form = document.querySelector('.payment-form');
    if (!form) return;
    
    // Clear previous payment method fields
    const existingFields = form.querySelectorAll('.payment-method-field');
    existingFields.forEach(field => field.remove());
    
    // Add method-specific fields if needed
    const methodFields = getPaymentMethodFields(method);
    if (methodFields) {
        form.insertAdjacentHTML('beforeend', methodFields);
    }
}

function getPaymentMethodFields(method) {
    // Return method-specific fields if needed
    return '';
}

function handleGuestFormSubmission(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const guestData = Object.fromEntries(formData);
    
    // Validate guest form
    if (!validateGuestForm(guestData)) {
        return;
    }
    
    // Save guest data
    saveGuestData(guestData);
    
    // Show success message
    showMessage('Guest information saved successfully!', 'success');
}

function validateGuestForm(data) {
    const requiredFields = ['firstName', 'lastName', 'email', 'phone'];
    
    for (const field of requiredFields) {
        if (!data[field] || data[field].trim() === '') {
            showMessage(`${getFieldLabel(field)} is required`, 'error');
            return false;
        }
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        showMessage('Please enter a valid email address', 'error');
        return false;
    }
    
    // Phone validation
    const phoneRegex = /^(\+94|0)?[0-9]{9}$/;
    if (!phoneRegex.test(data.phone.replace(/\D/g, ''))) {
        showMessage('Please enter a valid phone number', 'error');
        return false;
    }
    
    return true;
}

function saveGuestData(data) {
    const bookingData = JSON.parse(localStorage.getItem('bookingData') || '{}');
    bookingData.guestInfo = data;
    localStorage.setItem('bookingData', JSON.stringify(bookingData));
}

function handlePaymentFormSubmission(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const paymentData = Object.fromEntries(formData);
    
    // Validate payment form
    if (!validatePaymentForm(paymentData)) {
        return;
    }
    
    // Process payment
    processPayment(paymentData);
}

function validatePaymentForm(data) {
    const method = data.payment_method;
    
    if (!method) {
        showMessage('Please select a payment method', 'error');
        return false;
    }
    
    // Validate method-specific fields
    switch (method) {
        case 'payhere':
            return validateCardPayment(data);
        case 'ipay':
            return validateIpayPayment(data);
        case 'frimi':
            return validateFriMiPayment(data);
        case 'mcash':
            return validateMCashPayment(data);
        case 'bank_transfer':
            return validateBankTransfer(data);
        default:
            return true;
    }
}

function validateCardPayment(data) {
    const cardNumber = data.card_number?.replace(/\s/g, '');
    const expiryDate = data.expiry_date;
    const cvv = data.cvv;
    const cardholderName = data.cardholder_name;
    
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) {
        showMessage('Please fill in all card details', 'error');
        return false;
    }
    
    if (!validateCardNumber(cardNumber)) {
        showMessage('Please enter a valid card number', 'error');
        return false;
    }
    
    if (!validateExpiryDate(expiryDate)) {
        showMessage('Please enter a valid expiry date (MM/YY)', 'error');
        return false;
    }
    
    if (!validateCVV(cvv)) {
        showMessage('Please enter a valid CVV', 'error');
        return false;
    }
    
    return true;
}

function validateIpayPayment(data) {
    if (!data.mobile_number || !data.otp) {
        showMessage('Please enter mobile number and OTP', 'error');
        return false;
    }
    
    if (!validateMobileNumber(data.mobile_number)) {
        showMessage('Please enter a valid mobile number', 'error');
        return false;
    }
    
    if (!/^\d{6}$/.test(data.otp)) {
        showMessage('Please enter a valid 6-digit OTP', 'error');
        return false;
    }
    
    return true;
}

function validateFriMiPayment(data) {
    if (!data.frimi_account || !data.frimi_pin) {
        showMessage('Please enter FriMi account and PIN', 'error');
        return false;
    }
    
    if (!/^\d{6}$/.test(data.frimi_pin)) {
        showMessage('Please enter a valid 6-digit PIN', 'error');
        return false;
    }
    
    return true;
}

function validateMCashPayment(data) {
    if (!data.mcash_number || !data.mcash_pin) {
        showMessage('Please enter mCash number and PIN', 'error');
        return false;
    }
    
    if (!validateMobileNumber(data.mcash_number)) {
        showMessage('Please enter a valid mobile number', 'error');
        return false;
    }
    
    if (!/^\d{6}$/.test(data.mcash_pin)) {
        showMessage('Please enter a valid 6-digit PIN', 'error');
        return false;
    }
    
    return true;
}

function validateBankTransfer(data) {
    if (!data.bank || !data.account_number) {
        showMessage('Please select bank and enter account number', 'error');
        return false;
    }
    
    if (!/^\d{8,15}$/.test(data.account_number)) {
        showMessage('Please enter a valid account number', 'error');
        return false;
    }
    
    return true;
}

function validateCardNumber(cardNumber) {
    const cleanNumber = cardNumber.replace(/\D/g, '');
    if (cleanNumber.length < 13 || cleanNumber.length > 19) return false;
    
    let sum = 0;
    let isEven = false;
    
    for (let i = cleanNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cleanNumber.charAt(i));
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return sum % 10 === 0;
}

function validateExpiryDate(expiryDate) {
    const regex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!regex.test(expiryDate)) return false;
    
    const [month, year] = expiryDate.split('/');
    const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
    const now = new Date();
    
    return expiry > now;
}

function validateCVV(cvv) {
    return /^\d{3,4}$/.test(cvv);
}

function validateMobileNumber(mobile) {
    const cleanMobile = mobile.replace(/\D/g, '');
    return /^(\+94|0)?[0-9]{9}$/.test(cleanMobile);
}

function processPayment(paymentData) {
    // Show loading state
    showPaymentLoading(true);
    
    // Simulate payment processing
    setTimeout(() => {
        showPaymentLoading(false);
        
        // Simulate successful payment
        const result = {
            success: true,
            transactionId: 'TXN' + Date.now(),
            amount: getTotalAmount(),
            method: paymentData.payment_method
        };
        
        handlePaymentSuccess(result);
    }, 2000);
}

function showPaymentLoading(show) {
    const submitButton = document.querySelector('.payment-form button[type="submit"]');
    if (submitButton) {
        submitButton.disabled = show;
        submitButton.textContent = show ? 'Processing...' : 'Complete Payment';
    }
    
    const form = document.querySelector('.payment-form');
    if (show) {
        form.classList.add('loading');
    } else {
        form.classList.remove('loading');
    }
}

function handlePaymentSuccess(result) {
    // Save payment details
    const paymentDetails = {
        transactionId: result.transactionId,
        amount: result.amount,
        method: result.method,
        timestamp: new Date().toISOString(),
        status: 'completed'
    };
    
    localStorage.setItem('paymentDetails', JSON.stringify(paymentDetails));
    
    // Show success message
    showMessage('Payment successful! Redirecting to confirmation page...', 'success');
    
    // Redirect to confirmation page
    setTimeout(() => {
        window.location.href = 'booking-confirmation.html';
    }, 2000);
}

function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `payment-message ${type}`;
    messageDiv.textContent = message;
    
    const form = document.querySelector('.payment-form');
    form.insertBefore(messageDiv, form.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

function calculateNights(checkin, checkout) {
    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);
    const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
}

function getRoomPricing(roomType) {
    const pricing = {
        'Single Room': 4500,
        'Luxury Double Room': 6000,
        'Deluxe Triple Room': 6500
    };
    
    return pricing[roomType] || 6000;
}

function calculateTotalAmount(roomRate, nights, adults, children) {
    let total = roomRate * nights;
    
    // Add extra person charges
    if (adults > 2) {
        total += (adults - 2) * 1000 * nights;
    }
    
    // Add children charges
    if (children > 0) {
        total += children * 500 * nights;
    }
    
    return total;
}

function getTotalAmount() {
    const bookingData = JSON.parse(localStorage.getItem('bookingData') || '{}');
    const roomRate = getRoomPricing(bookingData.roomType);
    const nights = calculateNights(bookingData.checkin, bookingData.checkout);
    const adults = parseInt(bookingData.adults) || 2;
    const children = parseInt(bookingData.children) || 0;
    
    return calculateTotalAmount(roomRate, nights, adults, children);
}

function sendOTP() {
    const mobileNumber = document.querySelector('input[name="mobile_number"]').value;
    if (!mobileNumber) {
        showMessage('Please enter mobile number first', 'error');
        return;
    }
    
    // Simulate OTP sending
    showMessage('OTP sent to your mobile number', 'success');
}

function goBack() {
    window.history.back();
}

// Export functions for global access
window.BookingFunctions = {
    validateField,
    handlePaymentMethodChange,
    sendOTP,
    goBack
};
