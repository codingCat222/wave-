// ===== CART PAGE FUNCTIONALITY =====

let cart = JSON.parse(localStorage.getItem('wafefit_cart')) || [];
let couponCode = null;
let shippingCost = 0;
const FREE_SHIPPING_THRESHOLD = 50;

// Initialize cart page
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('cart.html')) {
        updateCartCount();
        displayCart();
        initCouponForm();
        initMobileMenu();
    }
});

// Display cart content
function displayCart() {
    const cartContent = document.getElementById('cartContent');
    if (!cartContent) return;
    
    if (cart.length === 0) {
        displayEmptyCart();
        return;
    }
    
    cartContent.innerHTML = createCartLayout();
    updateCartItems();
    updateCartSummary();
}

// Create cart layout
function createCartLayout() {
    return `
        <div class="cart-container">
            <div class="cart-items">
                <table class="cart-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Total</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody id="cartItemsTable">
                        <!-- Cart items loaded dynamically -->
                    </tbody>
                </table>
                
                <div class="coupon-section">
                    <h3>Have a coupon code?</h3>
                    <form class="coupon-form" onsubmit="applyCoupon(event)">
                        <input type="text" id="couponInput" placeholder="Enter coupon code">
                        <button type="submit" class="btn btn-primary">Apply</button>
                    </form>
                    <div id="couponMessage" style="margin-top: 10px;"></div>
                </div>
            </div>
            
            <div class="cart-summary">
                <h2 class="summary-title">Order Summary</h2>
                
                <div class="shipping-options">
                    <h4>Shipping Options</h4>
                    <div class="shipping-option">
                        <div class="shipping-info">
                            <i class="fas fa-shipping-fast"></i>
                            <div>
                                <div>Standard Shipping</div>
                                <small>5-7 business days</small>
                            </div>
                        </div>
                        <div class="shipping-price">
                            ${getSubtotal() >= FREE_SHIPPING_THRESHOLD ? 
                                '<span class="shipping-free">FREE</span>' : 
                                '$5.99'}
                        </div>
                    </div>
                    <div class="shipping-option">
                        <div class="shipping-info">
                            <i class="fas fa-rocket"></i>
                            <div>
                                <div>Express Shipping</div>
                                <small>2-3 business days</small>
                            </div>
                        </div>
                        <div class="shipping-price">$12.99</div>
                    </div>
                </div>
                
                <div class="summary-row">
                    <span>Subtotal:</span>
                    <span id="subtotal">$${getSubtotal().toFixed(2)}</span>
                </div>
                
                <div class="summary-row">
                    <span>Shipping:</span>
                    <span id="shippingCost">$${shippingCost.toFixed(2)}</span>
                </div>
                
                ${couponCode ? `
                    <div class="summary-row">
                        <span>Discount (${couponCode}):</span>
                        <span id="discountAmount" style="color: var(--success-color);">-$${getDiscountAmount().toFixed(2)}</span>
                    </div>
                ` : ''}
                
                <div class="summary-row">
                    <span>Tax:</span>
                    <span id="taxAmount">$${getTaxAmount().toFixed(2)}</span>
                </div>
                
                <div class="summary-total">
                    <span>Total:</span>
                    <span id="totalAmount">$${getTotalAmount().toFixed(2)}</span>
                </div>
                
                <div class="cart-actions">
                    <a href="products.html" class="btn btn-outline">
                        <i class="fas fa-arrow-left"></i> Continue Shopping
                    </a>
                    <a href="checkout.html" class="btn btn-primary">
                        Proceed to Checkout <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
                
                <div class="payment-methods" style="margin-top: 20px; text-align: center;">
                    <p style="margin-bottom: 10px; color: var(--gray-color);">We accept:</p>
                    <div style="display: flex; justify-content: center; gap: 15px; font-size: 1.5rem;">
                        <i class="fab fa-cc-visa" style="color: #1a1f71;"></i>
                        <i class="fab fa-cc-mastercard" style="color: #eb001b;"></i>
                        <i class="fab fa-cc-amex" style="color: #2e77bc;"></i>
                        <i class="fab fa-cc-paypal" style="color: #003087;"></i>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Update cart items in table
function updateCartItems() {
    const cartItemsTable = document.getElementById('cartItemsTable');
    if (!cartItemsTable) return;
    
    cartItemsTable.innerHTML = '';
    
    cart.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td data-label="Product">
                <div class="cart-item">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-category">${item.category || 'Fitness'}</div>
                        ${item.variant ? `
                            <div class="cart-item-variant">
                                ${item.variant.color ? `<span>Color: ${item.variant.color}</span>` : ''}
                                ${item.variant.size ? `<span>Size: ${item.variant.size}</span>` : ''}
                            </div>
                        ` : ''}
                    </div>
                </div>
            </td>
            <td data-label="Price">
                <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            </td>
            <td data-label="Quantity">
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateCartItemQuantity(${item.id}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <input type="number" class="quantity-input" 
                           value="${item.quantity}" 
                           min="1" 
                           max="${item.stock || 99}"
                           onchange="updateCartItemQuantityInput(${item.id}, this.value)">
                    <button class="quantity-btn" onclick="updateCartItemQuantity(${item.id}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </td>
            <td data-label="Total">
                <div class="cart-item-total">$${(item.price * item.quantity).toFixed(2)}</div>
            </td>
            <td data-label="Action">
                <button class="cart-item-remove" onclick="removeCartItem(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        cartItemsTable.appendChild(row);
    });
}

// Update cart summary
function updateCartSummary() {
    const subtotalElement = document.getElementById('subtotal');
    const shippingCostElement = document.getElementById('shippingCost');
    const taxAmountElement = document.getElementById('taxAmount');
    const totalAmountElement = document.getElementById('totalAmount');
    const discountAmountElement = document.getElementById('discountAmount');
    
    if (subtotalElement) subtotalElement.textContent = `$${getSubtotal().toFixed(2)}`;
    if (shippingCostElement) shippingCostElement.textContent = `$${shippingCost.toFixed(2)}`;
    if (taxAmountElement) taxAmountElement.textContent = `$${getTaxAmount().toFixed(2)}`;
    if (totalAmountElement) totalAmountElement.textContent = `$${getTotalAmount().toFixed(2)}`;
    if (discountAmountElement) discountAmountElement.textContent = `-$${getDiscountAmount().toFixed(2)}`;
}

// Calculate subtotal
function getSubtotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Calculate shipping cost
function calculateShipping() {
    shippingCost = getSubtotal() >= FREE_SHIPPING_THRESHOLD ? 0 : 5.99;
    return shippingCost;
}

// Calculate tax amount (8% tax rate)
function getTaxAmount() {
    const subtotal = getSubtotal();
    const discount = getDiscountAmount();
    const taxableAmount = subtotal - discount;
    return taxableAmount * 0.08; // 8% tax
}

// Calculate discount amount
function getDiscountAmount() {
    if (!couponCode) return 0;
    
    const subtotal = getSubtotal();
    
    // Apply coupon logic
    switch(couponCode.toUpperCase()) {
        case 'WAFEFIT10':
            return subtotal * 0.10; // 10% discount
        case 'FITNESS20':
            return subtotal >= 100 ? subtotal * 0.20 : 0; // 20% discount on orders over $100
        case 'FREE50':
            return 50; // $50 off
        default:
            return 0;
    }
}

// Calculate total amount
function getTotalAmount() {
    const subtotal = getSubtotal();
    const discount = getDiscountAmount();
    const shipping = calculateShipping();
    const tax = getTaxAmount();
    
    return subtotal - discount + shipping + tax;
}

// Update cart item quantity
function updateCartItemQuantity(productId, change) {
    const cartItem = cart.find(item => item.id == productId);
    
    if (!cartItem) return;
    
    const newQuantity = cartItem.quantity + change;
    
    if (newQuantity < 1) {
        removeCartItem(productId);
        return;
    }
    
    // Check stock availability
    fetch('data/products.json')
        .then(response => response.json())
        .then(products => {
            const product = products.find(p => p.id == productId);
            
            if (!product) return;
            
            if (newQuantity > (cartItem.stock || product.stock)) {
                showToast(`Only ${cartItem.stock || product.stock} items available in stock!`, 'warning');
                return;
            }
            
            // Update cart
            cartItem.quantity = newQuantity;
            
            // Save changes
            saveCart();
            
            // Update UI
            updateCartCount();
            updateCartItems();
            updateCartSummary();
            
            // Show notification
            showToast('Cart updated', 'success');
        })
        .catch(error => {
            console.error('Error updating cart:', error);
        });
}

// Update cart item quantity from input
function updateCartItemQuantityInput(productId, value) {
    const quantity = parseInt(value);
    
    if (isNaN(quantity) || quantity < 1) {
        updateCartItemQuantity(productId, -999); // Remove item
        return;
    }
    
    const cartItem = cart.find(item => item.id == productId);
    if (!cartItem) return;
    
    const change = quantity - cartItem.quantity;
    updateCartItemQuantity(productId, change);
}

// Remove cart item
function removeCartItem(productId) {
    if (!confirm('Are you sure you want to remove this item from your cart?')) return;
    
    cart = cart.filter(item => item.id != productId);
    saveCart();
    
    updateCartCount();
    displayCart();
    
    showToast('Item removed from cart', 'warning');
}

// Apply coupon
function applyCoupon(event) {
    event.preventDefault();
    
    const couponInput = document.getElementById('couponInput');
    const couponMessage = document.getElementById('couponMessage');
    
    if (!couponInput || !couponMessage) return;
    
    const code = couponInput.value.trim().toUpperCase();
    
    // Valid coupon codes
    const validCoupons = {
        'WAFEFIT10': '10% off your entire order',
        'FITNESS20': '20% off orders over $100',
        'FREE50': '$50 off your order'
    };
    
    if (!code) {
        couponMessage.innerHTML = '<span style="color: var(--danger-color);">Please enter a coupon code</span>';
        return;
    }
    
    if (validCoupons[code]) {
        couponCode = code;
        couponMessage.innerHTML = `
            <span style="color: var(--success-color);">
                <i class="fas fa-check-circle"></i> Coupon applied: ${validCoupons[code]}
            </span>
        `;
        couponInput.value = '';
        
        // Update cart summary
        updateCartSummary();
        showToast('Coupon applied successfully!', 'success');
    } else {
        couponMessage.innerHTML = '<span style="color: var(--danger-color);">Invalid coupon code</span>';
    }
}

// Initialize coupon form
function initCouponForm() {
    const couponForm = document.querySelector('.coupon-form');
    if (couponForm) {
        couponForm.addEventListener('submit', applyCoupon);
    }
}

// Display empty cart
function displayEmptyCart() {
    const cartContent = document.getElementById('cartContent');
    if (!cartContent) return;
    
    cartContent.innerHTML = `
        <div class="empty-cart">
            <div class="empty-cart-icon">
                <i class="fas fa-shopping-cart"></i>
            </div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any products to your cart yet.</p>
            <div class="cart-actions">
                <a href="products.html" class="btn btn-primary">
                    <i class="fas fa-store"></i> Browse Products
                </a>
                <a href="index.html" class="btn btn-outline">
                    <i class="fas fa-home"></i> Back to Home
                </a>
            </div>
            
            <div class="recommendations" style="margin-top: 50px;">
                <h3>You might also like:</h3>
                <div class="products-grid" id="recommendedProducts" style="margin-top: 20px;">
                    <!-- Recommended products loaded dynamically -->
                </div>
            </div>
        </div>
    `;
    
    // Load recommended products
    loadRecommendedProducts();
}

// Load recommended products for empty cart
function loadRecommendedProducts() {
    const recommendedContainer = document.getElementById('recommendedProducts');
    if (!recommendedContainer) return;
    
    fetch('data/products.json')
        .then(response => response.json())
        .then(products => {
            // Get 4 random products
            const recommended = [...products]
                .sort(() => Math.random() - 0.5)
                .slice(0, 4);
            
            recommendedContainer.innerHTML = '';
            recommended.forEach(product => {
                const productCard = createRecommendedProductCard(product);
                recommendedContainer.appendChild(productCard);
            });
        })
        .catch(error => {
            console.error('Error loading recommended products:', error);
        });
}

// Create recommended product card
function createRecommendedProductCard(product) {
    const div = document.createElement('div');
    div.className = 'product-card';
    div.innerHTML = `
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <div class="product-actions">
                <button class="action-btn" onclick="addToCart(${product.id})" title="Add to Cart">
                    <i class="fas fa-cart-plus"></i>
                </button>
            </div>
        </div>
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <h3 class="product-title">
                <a href="product-detail.html?id=${product.id}">${product.name}</a>
            </h3>
            <div class="product-price">
                <span class="current-price">$${product.price.toFixed(2)}</span>
                ${product.originalPrice ? `<span class="original-price">$${product.originalPrice.toFixed(2)}</span>` : ''}
            </div>
            <button class="btn btn-primary btn-block" onclick="addToCart(${product.id})" ${product.stock <= 0 ? 'disabled' : ''}>
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `;
    return div;
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('wafefit_cart', JSON.stringify(cart));
    
    // Also save cart to session storage for backup
    sessionStorage.setItem('wafefit_cart_backup', JSON.stringify(cart));
}

// Clear cart (for after checkout)
function clearCart() {
    cart = [];
    couponCode = null;
    shippingCost = 0;
    saveCart();
    updateCartCount();
    displayCart();
}

// Get cart item count
function getCartItemCount() {
    return cart.reduce((total, item) => total + item.quantity, 0);
}

// Check if cart is empty
function isCartEmpty() {
    return cart.length === 0;
}

// Initialize mobile menu for cart page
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

// Export functions for use in other files
window.updateCartItemQuantity = updateCartItemQuantity;
window.updateCartItemQuantityInput = updateCartItemQuantityInput;
window.removeCartItem = removeCartItem;
window.applyCoupon = applyCoupon;
window.getCartTotal = getTotalAmount;
window.clearCart = clearCart;
window.isCartEmpty = isCartEmpty;