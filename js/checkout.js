// ===== CHECKOUT PAGE FUNCTIONALITY =====

let currentStep = 1;
let shippingInfo = {};
let shippingMethod = 'standard';
let paymentMethod = 'credit_card';
let paymentDetails = {};

// Initialize checkout page
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('checkout.html')) {
        // Check if cart is empty
        if (isCartEmpty()) {
            window.location.href = 'cart.html';
            return;
        }
        
        updateCartCount();
        displayCheckoutStep();
        initMobileMenu();
        loadOrderSummary();
    }
});

// Display checkout step
function displayCheckoutStep() {
    const checkoutContent = document.getElementById('checkoutContent');
    if (!checkoutContent) return;
    
    // Update step indicators
    updateStepIndicators();
    
    switch(currentStep) {
        case 1:
            checkoutContent.innerHTML = createShippingStep();
            initShippingForm();
            break;
        case 2:
            checkoutContent.innerHTML = createPaymentStep();
            initPaymentForm();
            break;
        case 3:
            checkoutContent.innerHTML = createReviewStep();
            initReviewStep();
            break;
    }
}

// Update step indicators
function updateStepIndicators() {
    for (let i = 1; i <= 3; i++) {
        const step = document.getElementById(`step${i}`);
        if (!step) continue;
        
        step.classList.remove('active', 'completed');
        
        if (i < currentStep) {
            step.classList.add('completed');
        } else if (i === currentStep) {
            step.classList.add('active');
        }
    }
}

// Create shipping step
function createShippingStep() {
    return `
        <div class="checkout-container">
            <div class="checkout-forms">
                <!-- Contact Information -->
                <div class="checkout-form-section">
                    <h2 class="section-title">Contact Information</h2>
                    <div class="form-group">
                        <label class="form-label" for="email">Email Address</label>
                        <input type="email" id="email" class="form-control" required>
                    </div>
                </div>
                
                <!-- Shipping Address -->
                <div class="checkout-form-section">
                    <h2 class="section-title">Shipping Address</h2>
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="firstName">First Name</label>
                            <input type="text" id="firstName" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="lastName">Last Name</label>
                            <input type="text" id="lastName" class="form-control" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="address">Address</label>
                        <input type="text" id="address" class="form-control" required>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="address2">Apartment, suite, etc. (optional)</label>
                        <input type="text" id="address2" class="form-control">
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="city">City</label>
                            <input type="text" id="city" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="state">State</label>
                            <select id="state" class="form-control" required>
                                <option value="">Select State</option>
                                <option value="AL">Alabama</option>
                                <option value="AK">Alaska</option>
                                <option value="AZ">Arizona</option>
                                <option value="AR">Arkansas</option>
                                <option value="CA">California</option>
                                <option value="CO">Colorado</option>
                                <option value="CT">Connecticut</option>
                                <option value="DE">Delaware</option>
                                <option value="FL">Florida</option>
                                <option value="GA">Georgia</option>
                                <option value="HI">Hawaii</option>
                                <option value="ID">Idaho</option>
                                <option value="IL">Illinois</option>
                                <option value="IN">Indiana</option>
                                <option value="IA">Iowa</option>
                                <option value="KS">Kansas</option>
                                <option value="KY">Kentucky</option>
                                <option value="LA">Louisiana</option>
                                <option value="ME">Maine</option>
                                <option value="MD">Maryland</option>
                                <option value="MA">Massachusetts</option>
                                <option value="MI">Michigan</option>
                                <option value="MN">Minnesota</option>
                                <option value="MS">Mississippi</option>
                                <option value="MO">Missouri</option>
                                <option value="MT">Montana</option>
                                <option value="NE">Nebraska</option>
                                <option value="NV">Nevada</option>
                                <option value="NH">New Hampshire</option>
                                <option value="NJ">New Jersey</option>
                                <option value="NM">New Mexico</option>
                                <option value="NY">New York</option>
                                <option value="NC">North Carolina</option>
                                <option value="ND">North Dakota</option>
                                <option value="OH">Ohio</option>
                                <option value="OK">Oklahoma</option>
                                <option value="OR">Oregon</option>
                                <option value="PA">Pennsylvania</option>
                                <option value="RI">Rhode Island</option>
                                <option value="SC">South Carolina</option>
                                <option value="SD">South Dakota</option>
                                <option value="TN">Tennessee</option>
                                <option value="TX">Texas</option>
                                <option value="UT">Utah</option>
                                <option value="VT">Vermont</option>
                                <option value="VA">Virginia</option>
                                <option value="WA">Washington</option>
                                <option value="WV">West Virginia</option>
                                <option value="WI">Wisconsin</option>
                                <option value="WY">Wyoming</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="zip">ZIP Code</label>
                            <input type="text" id="zip" class="form-control" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="phone">Phone Number</label>
                            <input type="tel" id="phone" class="form-control" required>
                        </div>
                    </div>
                </div>
                
                <!-- Shipping Method -->
                <div class="checkout-form-section">
                    <h2 class="section-title">Shipping Method</h2>
                    <div class="shipping-options">
                        <div class="shipping-option ${shippingMethod === 'standard' ? 'selected' : ''}" onclick="selectShippingMethod('standard')">
                            <input type="radio" class="shipping-radio" name="shipping" ${shippingMethod === 'standard' ? 'checked' : ''}>
                            <div class="shipping-info">
                                <div class="shipping-name">Standard Shipping</div>
                                <div class="shipping-details">5-7 business days</div>
                            </div>
                            <div class="shipping-price">
                                ${getSubtotal() >= 50 ? 'FREE' : '$5.99'}
                            </div>
                        </div>
                        
                        <div class="shipping-option ${shippingMethod === 'express' ? 'selected' : ''}" onclick="selectShippingMethod('express')">
                            <input type="radio" class="shipping-radio" name="shipping" ${shippingMethod === 'express' ? 'checked' : ''}>
                            <div class="shipping-info">
                                <div class="shipping-name">Express Shipping</div>
                                <div class="shipping-details">2-3 business days</div>
                            </div>
                            <div class="shipping-price">$12.99</div>
                        </div>
                    </div>
                </div>
                
                <!-- Navigation -->
                <div class="checkout-navigation">
                    <a href="cart.html" class="btn btn-outline">
                        <i class="fas fa-arrow-left"></i> Return to Cart
                    </a>
                    <button class="btn btn-primary" onclick="validateShippingStep()">
                        Continue to Payment <i class="fas fa-arrow-right"></i>
                    </button>
                </div>
            </div>
            
            <div class="order-summary">
                <!-- Order summary loaded dynamically -->
            </div>
        </div>
    `;
}

// Create payment step
function createPaymentStep() {
    return `
        <div class="checkout-container">
            <div class="checkout-forms">
                <!-- Payment Method -->
                <div class="checkout-form-section">
                    <h2 class="section-title">Payment Method</h2>
                    <div class="payment-methods">
                        <div class="payment-method ${paymentMethod === 'credit_card' ? 'selected' : ''}" onclick="selectPaymentMethod('credit_card')">
                            <input type="radio" class="payment-radio" name="payment" ${paymentMethod === 'credit_card' ? 'checked' : ''}>
                            <div class="payment-info">
                                <i class="fas fa-credit-card payment-icon"></i>
                                <div class="payment-name">Credit Card</div>
                            </div>
                        </div>
                        
                        <div class="payment-method ${paymentMethod === 'paypal' ? 'selected' : ''}" onclick="selectPaymentMethod('paypal')">
                            <input type="radio" class="payment-radio" name="payment" ${paymentMethod === 'paypal' ? 'checked' : ''}>
                            <div class="payment-info">
                                <i class="fab fa-paypal payment-icon" style="color: #003087;"></i>
                                <div class="payment-name">PayPal</div>
                            </div>
                        </div>
                        
                        <div class="payment-method ${paymentMethod === 'apple_pay' ? 'selected' : ''}" onclick="selectPaymentMethod('apple_pay')">
                            <input type="radio" class="payment-radio" name="payment" ${paymentMethod === 'apple_pay' ? 'checked' : ''}>
                            <div class="payment-info">
                                <i class="fab fa-apple payment-icon"></i>
                                <div class="payment-name">Apple Pay</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Credit Card Details -->
                <div class="card-details ${paymentMethod === 'credit_card' ? 'active' : ''}" id="cardDetails">
                    <div class="form-group">
                        <label class="form-label" for="cardNumber">Card Number</label>
                        <input type="text" id="cardNumber" class="form-control" placeholder="1234 5678 9012 3456">
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="expiryDate">Expiry Date</label>
                            <input type="text" id="expiryDate" class="form-control" placeholder="MM/YY">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="cvv">CVV</label>
                            <input type="text" id="cvv" class="form-control" placeholder="123">
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label" for="cardName">Name on Card</label>
                        <input type="text" id="cardName" class="form-control">
                    </div>
                </div>
                
                <!-- Billing Address -->
                <div class="checkout-form-section">
                    <h2 class="section-title">Billing Address</h2>
                    <div class="form-group">
                        <label class="form-checkbox">
                            <input type="checkbox" id="sameAsShipping" checked>
                            Same as shipping address
                        </label>
                    </div>
                    
                    <div id="billingAddress" style="display: none;">
                        <div class="form-group">
                            <label class="form-label" for="billingAddress1">Address</label>
                            <input type="text" id="billingAddress1" class="form-control">
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label class="form-label" for="billingCity">City</label>
                                <input type="text" id="billingCity" class="form-control">
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="billingState">State</label>
                                <select id="billingState" class="form-control">
                                    <option value="">Select State</option>
                                    <!-- Same states as shipping -->
                                </select>
                            </div>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label" for="billingZip">ZIP Code</label>
                            <input type="text" id="billingZip" class="form-control">
                        </div>
                    </div>
                </div>
                
                <!-- Navigation -->
                <div class="checkout-navigation">
                    <button class="btn btn-outline" onclick="goToStep(1)">
                        <i class="fas fa-arrow-left"></i> Back to Shipping
                    </button>
                    <button class="btn btn-primary" onclick="validatePaymentStep()">
                        Review Order <i class="fas fa-arrow-right"></i>
                    </button>
                </div>
            </div>
            
            <div class="order-summary">
                <!-- Order summary loaded dynamically -->
            </div>
        </div>
    `;
}

// Create review step
function createReviewStep() {
    return `
        <div class="checkout-container">
            <div class="checkout-forms">
                <!-- Order Review -->
                <div class="checkout-form-section">
                    <h2 class="section-title">Review Your Order</h2>
                    
                    <!-- Shipping Information -->
                    <div class="review-section">
                        <h3>Shipping Information</h3>
                        <div id="shippingReview">
                            <!-- Shipping info loaded dynamically -->
                        </div>
                        <button class="btn btn-text" onclick="goToStep(1)">Edit</button>
                    </div>
                    
                    <!-- Payment Information -->
                    <div class="review-section">
                        <h3>Payment Method</h3>
                        <div id="paymentReview">
                            <!-- Payment info loaded dynamically -->
                        </div>
                        <button class="btn btn-text" onclick="goToStep(2)">Edit</button>
                    </div>
                    
                    <!-- Order Items -->
                    <div class="review-section">
                        <h3>Order Items</h3>
                        <div id="orderItemsReview">
                            <!-- Order items loaded dynamically -->
                        </div>
                    </div>
                    
                    <!-- Terms and Conditions -->
                    <div class="terms-agreement">
                        <div class="terms-checkbox">
                            <input type="checkbox" id="termsAgreement" required>
                            <label for="termsAgreement">
                                I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>. 
                                I understand that my order is subject to availability and confirmation of the order price.
                            </label>
                        </div>
                    </div>
                    
                    <!-- Secure Checkout -->
                    <div class="secure-checkout">
                        <i class="fas fa-lock"></i>
                        <span>Your payment is secure and encrypted</span>
                    </div>
                    
                    <!-- Place Order Button -->
                    <button class="btn btn-primary place-order-btn" onclick="placeOrder()" id="placeOrderBtn">
                        <i class="fas fa-lock"></i> Place Order
                    </button>
                </div>
            </div>
            
            <div class="order-summary">
                <!-- Order summary loaded dynamically -->
            </div>
        </div>
    `;
}

// Initialize shipping form
function initShippingForm() {
    // Load saved shipping info if exists
    const savedInfo = JSON.parse(localStorage.getItem('wafefit_shipping_info'));
    if (savedInfo) {
        document.getElementById('email').value = savedInfo.email || '';
        document.getElementById('firstName').value = savedInfo.firstName || '';
        document.getElementById('lastName').value = savedInfo.lastName || '';
        document.getElementById('address').value = savedInfo.address || '';
        document.getElementById('address2').value = savedInfo.address2 || '';
        document.getElementById('city').value = savedInfo.city || '';
        document.getElementById('state').value = savedInfo.state || '';
        document.getElementById('zip').value = savedInfo.zip || '';
        document.getElementById('phone').value = savedInfo.phone || '';
    }
    
    // Initialize same as billing checkbox
    const sameAsShipping = document.getElementById('sameAsShipping');
    if (sameAsShipping) {
        sameAsShipping.addEventListener('change', function() {
            const billingAddress = document.getElementById('billingAddress');
            if (billingAddress) {
                billingAddress.style.display = this.checked ? 'none' : 'block';
            }
        });
    }
}

// Initialize payment form
function initPaymentForm() {
    // Load saved payment info if exists
    const savedPayment = JSON.parse(localStorage.getItem('wafefit_payment_info'));
    if (savedPayment) {
        paymentMethod = savedPayment.method || 'credit_card';
        paymentDetails = savedPayment.details || {};
        
        if (document.getElementById('cardNumber')) {
            document.getElementById('cardNumber').value = paymentDetails.cardNumber || '';
            document.getElementById('expiryDate').value = paymentDetails.expiryDate || '';
            document.getElementById('cvv').value = paymentDetails.cvv || '';
            document.getElementById('cardName').value = paymentDetails.cardName || '';
        }
    }
}

// Initialize review step
function initReviewStep() {
    displayShippingReview();
    displayPaymentReview();
    displayOrderItemsReview();
    loadOrderSummary();
}

// Load order summary
function loadOrderSummary() {
    const orderSummary = document.querySelector('.order-summary');
    if (!orderSummary) return;
    
    const cart = JSON.parse(localStorage.getItem('wafefit_cart')) || [];
    const subtotal = getSubtotal();
    const shippingCost = getShippingCost();
    const tax = getTaxAmount();
    const discount = getDiscountAmount();
    const total = subtotal - discount + shippingCost + tax;
    
    orderSummary.innerHTML = `
        <h2 class="section-title">Order Summary</h2>
        
        <div class="order-items">
            ${cart.map(item => `
                <div class="order-item">
                    <div class="order-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="order-item-details">
                        <div class="order-item-name">${item.name}</div>
                        <div class="order-item-quantity">Qty: ${item.quantity}</div>
                    </div>
                    <div class="order-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                </div>
            `).join('')}
        </div>
        
        <div class="summary-row">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        
        <div class="summary-row">
            <span>Shipping:</span>
            <span>$${shippingCost.toFixed(2)}</span>
        </div>
        
        ${discount > 0 ? `
            <div class="summary-row">
                <span>Discount:</span>
                <span style="color: var(--success-color);">-$${discount.toFixed(2)}</span>
            </div>
        ` : ''}
        
        <div class="summary-row">
            <span>Tax:</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        
        <div class="summary-total">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
}

// Calculate subtotal
function getSubtotal() {
    const cart = JSON.parse(localStorage.getItem('wafefit_cart')) || [];
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Calculate shipping cost
function getShippingCost() {
    const subtotal = getSubtotal();
    
    if (shippingMethod === 'express') {
        return 12.99;
    } else {
        return subtotal >= 50 ? 0 : 5.99;
    }
}

// Calculate tax amount
function getTaxAmount() {
    const subtotal = getSubtotal();
    const discount = getDiscountAmount();
    const taxableAmount = subtotal - discount;
    return taxableAmount * 0.08; // 8% tax
}

// Calculate discount amount
function getDiscountAmount() {
    const couponCode = localStorage.getItem('wafefit_coupon_code');
    const subtotal = getSubtotal();
    
    if (!couponCode) return 0;
    
    switch(couponCode.toUpperCase()) {
        case 'WAFEFIT10':
            return subtotal * 0.10;
        case 'FITNESS20':
            return subtotal >= 100 ? subtotal * 0.20 : 0;
        case 'FREE50':
            return 50;
        default:
            return 0;
    }
}

// Select shipping method
function selectShippingMethod(method) {
    shippingMethod = method;
    
    // Update UI
    document.querySelectorAll('.shipping-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    const selectedOption = document.querySelector(`.shipping-option[onclick*="${method}"]`);
    if (selectedOption) {
        selectedOption.classList.add('selected');
        selectedOption.querySelector('input[type="radio"]').checked = true;
    }
    
    // Update shipping price display
    const shippingPrice = selectedOption?.querySelector('.shipping-price');
    if (shippingPrice) {
        const subtotal = getSubtotal();
        if (method === 'standard') {
            shippingPrice.textContent = subtotal >= 50 ? 'FREE' : '$5.99';
        }
    }
    
    // Update order summary
    loadOrderSummary();
}

// Select payment method
function selectPaymentMethod(method) {
    paymentMethod = method;
    
    // Update UI
    document.querySelectorAll('.payment-method').forEach(option => {
        option.classList.remove('selected');
    });
    
    const selectedOption = document.querySelector(`.payment-method[onclick*="${method}"]`);
    if (selectedOption) {
        selectedOption.classList.add('selected');
        selectedOption.querySelector('input[type="radio"]').checked = true;
    }
    
    // Show/hide card details
    const cardDetails = document.getElementById('cardDetails');
    if (cardDetails) {
        cardDetails.classList.toggle('active', method === 'credit_card');
    }
}

// Validate shipping step
function validateShippingStep() {
    // Get form values
    const email = document.getElementById('email').value.trim();
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value;
    const zip = document.getElementById('zip').value.trim();
    const phone = document.getElementById('phone').value.trim();
    
    // Validate required fields
    if (!email || !firstName || !lastName || !address || !city || !state || !zip || !phone) {
        showToast('Please fill all required fields', 'error');
        return;
    }
    
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    // Validate phone
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''))) {
        showToast('Please enter a valid phone number', 'error');
        return;
    }
    
    // Validate ZIP code
    const zipRegex = /^\d{5}(-\d{4})?$/;
    if (!zipRegex.test(zip)) {
        showToast('Please enter a valid ZIP code', 'error');
        return;
    }
    
    // Save shipping info
    shippingInfo = {
        email,
        firstName,
        lastName,
        address,
        address2: document.getElementById('address2').value.trim(),
        city,
        state,
        zip,
        phone,
        shippingMethod
    };
    
    // Save to localStorage
    localStorage.setItem('wafefit_shipping_info', JSON.stringify(shippingInfo));
    
    // Proceed to next step
    goToStep(2);
}

// Validate payment step
function validatePaymentStep() {
    if (paymentMethod === 'credit_card') {
        // Validate card details
        const cardNumber = document.getElementById('cardNumber').value.trim();
        const expiryDate = document.getElementById('expiryDate').value.trim();
        const cvv = document.getElementById('cvv').value.trim();
        const cardName = document.getElementById('cardName').value.trim();
        
        if (!cardNumber || !expiryDate || !cvv || !cardName) {
            showToast('Please fill all card details', 'error');
            return;
        }
        
        // Validate card number (simplified)
        if (cardNumber.replace(/\s/g, '').length < 15) {
            showToast('Please enter a valid card number', 'error');
            return;
        }
        
        // Validate expiry date
        const expiryRegex = /^(0[1-9]|1[0-2])\/?([0-9]{2})$/;
        if (!expiryRegex.test(expiryDate)) {
            showToast('Please enter a valid expiry date (MM/YY)', 'error');
            return;
        }
        
        // Validate CVV
        if (cvv.length < 3) {
            showToast('Please enter a valid CVV', 'error');
            return;
        }
        
        // Save payment details
        paymentDetails = {
            cardNumber,
            expiryDate,
            cvv,
            cardName
        };
    }
    
    // Save payment info
    const paymentInfo = {
        method: paymentMethod,
        details: paymentDetails
    };
    
    localStorage.setItem('wafefit_payment_info', JSON.stringify(paymentInfo));
    
    // Proceed to next step
    goToStep(3);
}

// Display shipping review
function displayShippingReview() {
    const shippingReview = document.getElementById('shippingReview');
    if (!shippingReview || !shippingInfo.firstName) return;
    
    shippingReview.innerHTML = `
        <p><strong>${shippingInfo.firstName} ${shippingInfo.lastName}</strong></p>
        <p>${shippingInfo.address}</p>
        ${shippingInfo.address2 ? `<p>${shippingInfo.address2}</p>` : ''}
        <p>${shippingInfo.city}, ${shippingInfo.state} ${shippingInfo.zip}</p>
        <p>${shippingInfo.phone}</p>
        <p>${shippingInfo.email}</p>
        <p><strong>Shipping Method:</strong> ${shippingMethod === 'standard' ? 'Standard Shipping' : 'Express Shipping'}</p>
    `;
}

// Display payment review
function displayPaymentReview() {
    const paymentReview = document.getElementById('paymentReview');
    if (!paymentReview) return;
    
    let paymentText = '';
    
    switch(paymentMethod) {
        case 'credit_card':
            paymentText = `Credit Card ending in ${paymentDetails.cardNumber?.slice(-4) || '****'}`;
            break;
        case 'paypal':
            paymentText = 'PayPal';
            break;
        case 'apple_pay':
            paymentText = 'Apple Pay';
            break;
        default:
            paymentText = paymentMethod;
    }
    
    paymentReview.innerHTML = `<p><strong>${paymentText}</strong></p>`;
}

// Display order items review
function displayOrderItemsReview() {
    const orderItemsReview = document.getElementById('orderItemsReview');
    if (!orderItemsReview) return;
    
    const cart = JSON.parse(localStorage.getItem('wafefit_cart')) || [];
    
    if (cart.length === 0) {
        orderItemsReview.innerHTML = '<p>No items in cart</p>';
        return;
    }
    
    orderItemsReview.innerHTML = `
        <div style="max-height: 200px; overflow-y: auto; padding-right: 10px;">
            ${cart.map(item => `
                <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--light-gray);">
                    <div>
                        <div style="font-weight: 600;">${item.name}</div>
                        <div style="font-size: 14px; color: var(--gray-color);">Qty: ${item.quantity}</div>
                    </div>
                    <div style="font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</div>
                </div>
            `).join('')}
        </div>
    `;
}

// Go to specific step
function goToStep(step) {
    currentStep = step;
    displayCheckoutStep();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Place order
function placeOrder() {
    const termsCheckbox = document.getElementById('termsAgreement');
    if (!termsCheckbox || !termsCheckbox.checked) {
        showToast('Please agree to the terms and conditions', 'error');
        return;
    }
    
    // Show loading overlay
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.classList.add('active');
    }
    
    // Disable place order button
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    if (placeOrderBtn) {
        placeOrderBtn.disabled = true;
    }
    
    // Simulate order processing
    setTimeout(() => {
        // Create order
        const order = createOrder();
        
        // Save order
        saveOrder(order);
        
        // Clear cart
        clearCart();
        
        // Clear checkout data
        localStorage.removeItem('wafefit_shipping_info');
        localStorage.removeItem('wafefit_payment_info');
        localStorage.removeItem('wafefit_coupon_code');
        
        // Hide loading overlay
        if (loadingOverlay) {
            loadingOverlay.classList.remove('active');
        }
        
        // Redirect to order confirmation
        window.location.href = `order-confirmation.html?orderId=${order.id}`;
    }, 2000);
}

// Create order object
function createOrder() {
    const cart = JSON.parse(localStorage.getItem('wafefit_cart')) || [];
    const subtotal = getSubtotal();
    const shippingCost = getShippingCost();
    const tax = getTaxAmount();
    const discount = getDiscountAmount();
    const total = subtotal - discount + shippingCost + tax;
    
    return {
        id: 'WF' + Date.now() + Math.floor(Math.random() * 1000),
        date: new Date().toISOString(),
        status: 'processing',
        customer: shippingInfo,
        shippingMethod,
        paymentMethod,
        items: cart,
        subtotal,
        shipping: shippingCost,
        tax,
        discount,
        total,
        couponCode: localStorage.getItem('wafefit_coupon_code')
    };
}

// Save order
function saveOrder(order) {
    // Get existing orders
    let orders = JSON.parse(localStorage.getItem('wafefit_orders')) || [];
    
    // Add new order
    orders.push(order);
    
    // Save back to localStorage
    localStorage.setItem('wafefit_orders', JSON.stringify(orders));
    
    // Also save to admin orders
    let adminOrders = JSON.parse(localStorage.getItem('wafefit_admin_orders')) || [];
    adminOrders.push(order);
    localStorage.setItem('wafefit_admin_orders', JSON.stringify(adminOrders));
}

// Check if cart is empty
function isCartEmpty() {
    const cart = JSON.parse(localStorage.getItem('wafefit_cart')) || [];
    return cart.length === 0;
}

// Show toast notification
function showToast(message, type = 'info') {
    // Remove existing toasts
    document.querySelectorAll('.toast').forEach(toast => toast.remove());
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${getToastIcon(type)}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(toast);
    
    // Auto remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideDown 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function getToastIcon(type) {
    switch(type) {
        case 'success': return 'check-circle';
        case 'error': return 'exclamation-circle';
        case 'warning': return 'exclamation-triangle';
        default: return 'info-circle';
    }
}

// Initialize mobile menu
function initMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');
    const closeBtn = document.querySelector('.close-mobile-menu');
    
    if (mobileMenuBtn && mobileNav) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileNav.classList.add('active');
        });
        
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                mobileNav.classList.remove('active');
            });
        }
        
        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileNav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mobileNav.classList.remove('active');
            }
        });
    }
}

// Export functions for use in other files
window.selectShippingMethod = selectShippingMethod;
window.selectPaymentMethod = selectPaymentMethod;
window.goToStep = goToStep;
window.validateShippingStep = validateShippingStep;
window.validatePaymentStep = validatePaymentStep;
window.placeOrder = placeOrder;