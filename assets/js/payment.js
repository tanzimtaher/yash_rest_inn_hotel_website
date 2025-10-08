// Payment Integration for Sri Lankan Payment Gateways
// Supports PayHere, Ipay, FriMi, mCash, and local bank transfers

class PaymentManager {
    constructor() {
        this.gateways = {
            payhere: new PayHereGateway(),
            ipay: new IpayGateway(),
            frimi: new FriMiGateway(),
            mcash: new MCashGateway(),
            bank_transfer: new BankTransferGateway()
        };
        this.currentGateway = null;
        this.bookingData = null;
    }

    // Initialize payment system
    initialize() {
        this.loadPaymentScripts();
        this.setupPaymentForms();
        this.loadSavedPaymentMethods();
    }

    // Load external payment gateway scripts
    loadPaymentScripts() {
        // PayHere script
        if (!document.querySelector('script[src*="payhere"]')) {
            const payhereScript = document.createElement('script');
            payhereScript.src = 'https://www.payhere.lk/lib/payhere.js';
            payhereScript.async = true;
            document.head.appendChild(payhereScript);
        }

        // Ipay script
        if (!document.querySelector('script[src*="ipay"]')) {
            const ipayScript = document.createElement('script');
            ipayScript.src = 'https://ipay.lk/js/ipay.js';
            ipayScript.async = true;
            document.head.appendChild(ipayScript);
        }
    }

    // Setup payment forms and event listeners
    setupPaymentForms() {
        const paymentForms = document.querySelectorAll('.payment-form');
        paymentForms.forEach(form => {
            form.addEventListener('submit', this.handlePaymentSubmission.bind(this));
        });

        // Payment method selection
        const paymentMethods = document.querySelectorAll('input[name="payment_method"]');
        paymentMethods.forEach(method => {
            method.addEventListener('change', this.handlePaymentMethodChange.bind(this));
        });
    }

    // Handle payment method selection
    handlePaymentMethodChange(event) {
        const selectedMethod = event.target.value;
        this.currentGateway = this.gateways[selectedMethod];
        
        // Show/hide relevant payment fields
        this.togglePaymentFields(selectedMethod);
        
        // Update payment form
        this.updatePaymentForm(selectedMethod);
    }

    // Toggle payment fields based on selected method
    togglePaymentFields(method) {
        const allFields = document.querySelectorAll('.payment-field');
        allFields.forEach(field => field.style.display = 'none');

        const methodFields = document.querySelectorAll(`.payment-field[data-method="${method}"]`);
        methodFields.forEach(field => field.style.display = 'block');
    }

    // Update payment form based on selected method
    updatePaymentForm(method) {
        const form = document.querySelector('.payment-form');
        if (!form) return;

        // Clear existing payment-specific fields
        const existingFields = form.querySelectorAll('.payment-method-field');
        existingFields.forEach(field => field.remove());

        // Add method-specific fields
        const methodFields = this.getPaymentMethodFields(method);
        form.insertAdjacentHTML('beforeend', methodFields);
    }

    // Get payment method specific fields
    getPaymentMethodFields(method) {
        const fields = {
            payhere: `
                <div class="payment-method-field">
                    <label>Card Number</label>
                    <input type="text" name="card_number" placeholder="1234 5678 9012 3456" maxlength="19">
                </div>
                <div class="payment-method-field">
                    <label>Expiry Date</label>
                    <input type="text" name="expiry_date" placeholder="MM/YY" maxlength="5">
                </div>
                <div class="payment-method-field">
                    <label>CVV</label>
                    <input type="text" name="cvv" placeholder="123" maxlength="4">
                </div>
            `,
            ipay: `
                <div class="payment-method-field">
                    <label>Mobile Number</label>
                    <input type="tel" name="mobile_number" placeholder="+94 77 123 4567">
                </div>
                <div class="payment-method-field">
                    <label>OTP</label>
                    <input type="text" name="otp" placeholder="Enter OTP" maxlength="6">
                </div>
            `,
            frimi: `
                <div class="payment-method-field">
                    <label>FriMi Account</label>
                    <input type="text" name="frimi_account" placeholder="Enter FriMi account">
                </div>
                <div class="payment-method-field">
                    <label>PIN</label>
                    <input type="password" name="frimi_pin" placeholder="Enter PIN" maxlength="6">
                </div>
            `,
            mcash: `
                <div class="payment-method-field">
                    <label>mCash Number</label>
                    <input type="tel" name="mcash_number" placeholder="+94 77 123 4567">
                </div>
                <div class="payment-method-field">
                    <label>PIN</label>
                    <input type="password" name="mcash_pin" placeholder="Enter PIN" maxlength="6">
                </div>
            `,
            bank_transfer: `
                <div class="payment-method-field">
                    <label>Bank</label>
                    <select name="bank">
                        <option value="">Select Bank</option>
                        <option value="commercial">Commercial Bank of Ceylon</option>
                        <option value="peoples">People's Bank</option>
                        <option value="sampath">Sampath Bank</option>
                        <option value="hatton">Hatton National Bank</option>
                    </select>
                </div>
                <div class="payment-method-field">
                    <label>Account Number</label>
                    <input type="text" name="account_number" placeholder="Enter account number">
                </div>
            `
        };

        return fields[method] || '';
    }

    // Handle payment form submission
    handlePaymentSubmission(event) {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const paymentData = Object.fromEntries(formData);
        
        // Validate payment data
        if (!this.validatePaymentData(paymentData)) {
            return;
        }

        // Process payment
        this.processPayment(paymentData);
    }

    // Validate payment data
    validatePaymentData(data) {
        const method = data.payment_method;
        
        switch (method) {
            case 'payhere':
                return this.validateCardPayment(data);
            case 'ipay':
                return this.validateIpayPayment(data);
            case 'frimi':
                return this.validateFriMiPayment(data);
            case 'mcash':
                return this.validateMCashPayment(data);
            case 'bank_transfer':
                return this.validateBankTransfer(data);
            default:
                alert('Please select a payment method');
                return false;
        }
    }

    // Validate card payment
    validateCardPayment(data) {
        const cardNumber = data.card_number.replace(/\s/g, '');
        const expiryDate = data.expiry_date;
        const cvv = data.cvv;

        if (!this.validateCardNumber(cardNumber)) {
            alert('Please enter a valid card number');
            return false;
        }

        if (!this.validateExpiryDate(expiryDate)) {
            alert('Please enter a valid expiry date (MM/YY)');
            return false;
        }

        if (!this.validateCVV(cvv)) {
            alert('Please enter a valid CVV');
            return false;
        }

        return true;
    }

    // Validate card number using Luhn algorithm
    validateCardNumber(cardNumber) {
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

    // Validate expiry date
    validateExpiryDate(expiryDate) {
        const regex = /^(0[1-9]|1[0-2])\/\d{2}$/;
        if (!regex.test(expiryDate)) return false;

        const [month, year] = expiryDate.split('/');
        const expiry = new Date(2000 + parseInt(year), parseInt(month) - 1);
        const now = new Date();

        return expiry > now;
    }

    // Validate CVV
    validateCVV(cvv) {
        return /^\d{3,4}$/.test(cvv);
    }

    // Validate Ipay payment
    validateIpayPayment(data) {
        if (!data.mobile_number || !data.otp) {
            alert('Please enter mobile number and OTP');
            return false;
        }

        if (!this.validateMobileNumber(data.mobile_number)) {
            alert('Please enter a valid mobile number');
            return false;
        }

        if (!/^\d{6}$/.test(data.otp)) {
            alert('Please enter a valid 6-digit OTP');
            return false;
        }

        return true;
    }

    // Validate FriMi payment
    validateFriMiPayment(data) {
        if (!data.frimi_account || !data.frimi_pin) {
            alert('Please enter FriMi account and PIN');
            return false;
        }

        if (!/^\d{6}$/.test(data.frimi_pin)) {
            alert('Please enter a valid 6-digit PIN');
            return false;
        }

        return true;
    }

    // Validate mCash payment
    validateMCashPayment(data) {
        if (!data.mcash_number || !data.mcash_pin) {
            alert('Please enter mCash number and PIN');
            return false;
        }

        if (!this.validateMobileNumber(data.mcash_number)) {
            alert('Please enter a valid mobile number');
            return false;
        }

        if (!/^\d{6}$/.test(data.mcash_pin)) {
            alert('Please enter a valid 6-digit PIN');
            return false;
        }

        return true;
    }

    // Validate bank transfer
    validateBankTransfer(data) {
        if (!data.bank || !data.account_number) {
            alert('Please select bank and enter account number');
            return false;
        }

        if (!/^\d{8,15}$/.test(data.account_number)) {
            alert('Please enter a valid account number');
            return false;
        }

        return true;
    }

    // Validate mobile number
    validateMobileNumber(mobile) {
        const cleanMobile = mobile.replace(/\D/g, '');
        return /^(\+94|0)?[0-9]{9}$/.test(cleanMobile);
    }

    // Process payment
    async processPayment(paymentData) {
        const method = paymentData.payment_method;
        const gateway = this.gateways[method];

        if (!gateway) {
            alert('Selected payment method is not available');
            return;
        }

        try {
            // Show loading state
            this.showPaymentLoading(true);

            // Process payment through selected gateway
            const result = await gateway.processPayment(paymentData);

            if (result.success) {
                this.handlePaymentSuccess(result);
            } else {
                this.handlePaymentError(result.error);
            }
        } catch (error) {
            this.handlePaymentError(error.message);
        } finally {
            this.showPaymentLoading(false);
        }
    }

    // Handle successful payment
    handlePaymentSuccess(result) {
        // Save payment details
        this.savePaymentDetails(result);
        
        // Show success message
        this.showPaymentMessage('Payment successful! Redirecting to confirmation page...', 'success');
        
        // Redirect to confirmation page
        setTimeout(() => {
            window.location.href = 'booking-confirmation.html';
        }, 2000);
    }

    // Handle payment error
    handlePaymentError(error) {
        this.showPaymentMessage(`Payment failed: ${error}`, 'error');
    }

    // Show payment loading state
    showPaymentLoading(show) {
        const submitButton = document.querySelector('.payment-form button[type="submit"]');
        if (submitButton) {
            submitButton.disabled = show;
            submitButton.textContent = show ? 'Processing...' : 'Pay Now';
        }
    }

    // Show payment message
    showPaymentMessage(message, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `payment-message ${type}`;
        messageDiv.textContent = message;
        
        const form = document.querySelector('.payment-form');
        form.insertBefore(messageDiv, form.firstChild);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }

    // Save payment details
    savePaymentDetails(result) {
        const paymentDetails = {
            transactionId: result.transactionId,
            amount: result.amount,
            method: result.method,
            timestamp: new Date().toISOString(),
            status: 'completed'
        };
        
        localStorage.setItem('paymentDetails', JSON.stringify(paymentDetails));
    }

    // Load saved payment methods
    loadSavedPaymentMethods() {
        const savedMethods = localStorage.getItem('savedPaymentMethods');
        if (savedMethods) {
            const methods = JSON.parse(savedMethods);
            this.displaySavedMethods(methods);
        }
    }

    // Display saved payment methods
    displaySavedMethods(methods) {
        const container = document.querySelector('.saved-payment-methods');
        if (!container) return;

        container.innerHTML = methods.map(method => `
            <div class="saved-method" data-method="${method.type}">
                <span class="method-name">${method.name}</span>
                <span class="method-number">${method.maskedNumber}</span>
                <button onclick="useSavedMethod('${method.type}')">Use</button>
            </div>
        `).join('');
    }

    // Use saved payment method
    useSavedMethod(methodType) {
        const methodInput = document.querySelector(`input[value="${methodType}"]`);
        if (methodInput) {
            methodInput.checked = true;
            this.handlePaymentMethodChange({ target: methodInput });
        }
    }
}

// PayHere Gateway Integration
class PayHereGateway {
    constructor() {
        this.merchantId = 'YOUR_PAYHERE_MERCHANT_ID';
        this.merchantSecret = 'YOUR_PAYHERE_MERCHANT_SECRET';
        this.sandbox = true; // Set to false for production
    }

    async processPayment(paymentData) {
        const paymentRequest = {
            merchant_id: this.merchantId,
            return_url: window.location.origin + '/payment-success.html',
            cancel_url: window.location.origin + '/payment-cancel.html',
            notify_url: window.location.origin + '/payment-notify.html',
            first_name: paymentData.first_name,
            last_name: paymentData.last_name,
            email: paymentData.email,
            phone: paymentData.phone,
            address: paymentData.address,
            city: paymentData.city,
            country: 'Sri Lanka',
            order_id: paymentData.booking_id,
            items: paymentData.items,
            currency: 'LKR',
            amount: paymentData.amount,
            hash: this.generateHash(paymentData)
        };

        return new Promise((resolve, reject) => {
            if (typeof PayHere !== 'undefined') {
                PayHere.startPayment(paymentRequest, (response) => {
                    if (response.status === 'success') {
                        resolve({
                            success: true,
                            transactionId: response.payment_id,
                            amount: paymentData.amount,
                            method: 'payhere'
                        });
                    } else {
                        reject(new Error(response.message || 'Payment failed'));
                    }
                });
            } else {
                reject(new Error('PayHere SDK not loaded'));
            }
        });
    }

    generateHash(paymentData) {
        // Generate hash for PayHere (implementation depends on PayHere documentation)
        const hashString = `${this.merchantId}${paymentData.booking_id}${paymentData.amount}LKR${paymentData.email}${this.merchantSecret}`;
        return btoa(hashString); // Simple base64 encoding - use proper hash in production
    }
}

// Ipay Gateway Integration
class IpayGateway {
    constructor() {
        this.apiKey = 'YOUR_IPAY_API_KEY';
        this.apiSecret = 'YOUR_IPAY_API_SECRET';
        this.baseUrl = 'https://api.ipay.lk/v1';
    }

    async processPayment(paymentData) {
        const requestData = {
            amount: paymentData.amount,
            currency: 'LKR',
            mobile: paymentData.mobile_number,
            otp: paymentData.otp,
            reference: paymentData.booking_id,
            description: 'Hotel Booking Payment'
        };

        try {
            const response = await fetch(`${this.baseUrl}/payments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify(requestData)
            });

            const result = await response.json();

            if (result.success) {
                return {
                    success: true,
                    transactionId: result.transaction_id,
                    amount: paymentData.amount,
                    method: 'ipay'
                };
            } else {
                throw new Error(result.message || 'Payment failed');
            }
        } catch (error) {
            throw new Error(`Ipay payment failed: ${error.message}`);
        }
    }
}

// FriMi Gateway Integration
class FriMiGateway {
    constructor() {
        this.apiKey = 'YOUR_FRIMI_API_KEY';
        this.apiSecret = 'YOUR_FRIMI_API_SECRET';
        this.baseUrl = 'https://api.frimi.lk/v1';
    }

    async processPayment(paymentData) {
        const requestData = {
            amount: paymentData.amount,
            currency: 'LKR',
            account: paymentData.frimi_account,
            pin: paymentData.frimi_pin,
            reference: paymentData.booking_id,
            description: 'Hotel Booking Payment'
        };

        try {
            const response = await fetch(`${this.baseUrl}/payments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify(requestData)
            });

            const result = await response.json();

            if (result.success) {
                return {
                    success: true,
                    transactionId: result.transaction_id,
                    amount: paymentData.amount,
                    method: 'frimi'
                };
            } else {
                throw new Error(result.message || 'Payment failed');
            }
        } catch (error) {
            throw new Error(`FriMi payment failed: ${error.message}`);
        }
    }
}

// mCash Gateway Integration
class MCashGateway {
    constructor() {
        this.apiKey = 'YOUR_MCASH_API_KEY';
        this.apiSecret = 'YOUR_MCASH_API_SECRET';
        this.baseUrl = 'https://api.mcash.lk/v1';
    }

    async processPayment(paymentData) {
        const requestData = {
            amount: paymentData.amount,
            currency: 'LKR',
            mobile: paymentData.mcash_number,
            pin: paymentData.mcash_pin,
            reference: paymentData.booking_id,
            description: 'Hotel Booking Payment'
        };

        try {
            const response = await fetch(`${this.baseUrl}/payments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`
                },
                body: JSON.stringify(requestData)
            });

            const result = await response.json();

            if (result.success) {
                return {
                    success: true,
                    transactionId: result.transaction_id,
                    amount: paymentData.amount,
                    method: 'mcash'
                };
            } else {
                throw new Error(result.message || 'Payment failed');
            }
        } catch (error) {
            throw new Error(`mCash payment failed: ${error.message}`);
        }
    }
}

// Bank Transfer Gateway
class BankTransferGateway {
    constructor() {
        this.bankAccounts = {
            commercial: {
                name: 'Commercial Bank of Ceylon',
                account: '1234567890',
                branch: 'Negombo Branch'
            },
            peoples: {
                name: 'People\'s Bank',
                account: '0987654321',
                branch: 'Negombo Branch'
            },
            sampath: {
                name: 'Sampath Bank',
                account: '1122334455',
                branch: 'Negombo Branch'
            },
            hatton: {
                name: 'Hatton National Bank',
                account: '5544332211',
                branch: 'Negombo Branch'
            }
        };
    }

    async processPayment(paymentData) {
        const bankInfo = this.bankAccounts[paymentData.bank];
        
        if (!bankInfo) {
            throw new Error('Invalid bank selected');
        }

        // For bank transfer, we generate a reference number and show bank details
        const referenceNumber = this.generateReferenceNumber();
        
        return {
            success: true,
            transactionId: referenceNumber,
            amount: paymentData.amount,
            method: 'bank_transfer',
            bankInfo: bankInfo,
            instructions: this.getBankTransferInstructions(bankInfo, referenceNumber, paymentData.amount)
        };
    }

    generateReferenceNumber() {
        return 'BT' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
    }

    getBankTransferInstructions(bankInfo, reference, amount) {
        return `
            Please transfer LKR ${amount.toLocaleString()} to:
            Bank: ${bankInfo.name}
            Account: ${bankInfo.account}
            Branch: ${bankInfo.branch}
            Reference: ${reference}
            
            Please send proof of payment to yashrestinn@gmail.com
        `;
    }
}

// Initialize payment system when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    const paymentManager = new PaymentManager();
    paymentManager.initialize();
    
    // Make payment manager globally available
    window.PaymentManager = paymentManager;
});

// Export for use in other scripts
window.PaymentManager = PaymentManager;
