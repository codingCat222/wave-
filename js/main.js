// ===== MAIN JAVASCRIPT FILE =====

// Global Variables
let cart = JSON.parse(localStorage.getItem('wafefit_cart')) || [];
let products = [];
let currentUser = JSON.parse(localStorage.getItem('wafefit_user')) || null;

// DOM Ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize components
    initCart();
    initNavigation();
    initMobileMenu();
    loadProducts();
    initCountdownTimer();
    initNotifications();
    initQuickView();
    initWishlist();
    
    // Update cart count on all pages
    updateCartCount();
    
    // Check for saved user
    if (currentUser) {
        updateUserUI();
    }
});

// ===== CART FUNCTIONS =====
function initCart() {
    // Load cart from localStorage
    cart = JSON.parse(localStorage.getItem('wafefit_cart')) || [];
    
    // Initialize cart sidebar if exists
    const cartSidebar = document.getElementById('cartSidebar');
    if (cartSidebar) {
        initCartSidebar();
    }
}

function updateCartCount() {
    const cartCountElements = document.querySelectorAll('.cart-count');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    cartCountElements.forEach(element => {
        element.textContent = totalItems;
        element.style.display = totalItems > 0 ? 'flex' : 'none';
    });
}

function addToCart(productId, quantity = 1) {
    fetch('data/products.json')
        .then(response => response.json())
        .then(allProducts => {
            const product = allProducts.find(p => p.id == productId);
            
            if (!product) {
                showToast('Product not found!', 'error');
                return;
            }
            
            if (product.stock < quantity) {
                showToast(`Only ${product.stock} items available in stock!`, 'warning');
                return;
            }
            
            // Check if product already in cart
            const existingItem = cart.find(item => item.id == productId);
            
            if (existingItem) {
                if (existingItem.quantity + quantity > product.stock) {
                    showToast(`Cannot add more than available stock!`, 'warning');
                    return;
                }
                existingItem.quantity += quantity;
            } else {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    quantity: quantity,
                    stock: product.stock
                });
            }
            
            // Update product stock in the products array
            product.stock -= quantity;
            
            // Save to localStorage
            saveCart();
            saveProducts(allProducts);
            
            // Update UI
            updateCartCount();
            updateCartDisplay();
            
            // Show success message
            showToast(`${product.name} added to cart!`, 'success');
            
            // Update product stock display
            updateProductStockDisplay(productId, product.stock);
            
            // Open cart sidebar
            openCart();
        })
        .catch(error => {
            console.error('Error adding to cart:', error);
            showToast('Error adding product to cart', 'error');
        });
}

function removeFromCart(productId) {
    const productIndex = cart.findIndex(item => item.id == productId);
    
    if (productIndex !== -1) {
        const removedItem = cart[productIndex];
        
        // Restore product stock
        fetch('data/products.json')
            .then(response => response.json())
            .then(allProducts => {
                const product = allProducts.find(p => p.id == productId);
                if (product) {
                    product.stock += removedItem.quantity;
                    saveProducts(allProducts);
                }
                
                // Remove from cart
                cart.splice(productIndex, 1);
                saveCart();
                updateCartCount();
                updateCartDisplay();
                
                showToast('Item removed from cart', 'warning');
                
                // Update product stock display
                updateProductStockDisplay(productId, product ? product.stock : 0);
            });
    }
}

function updateCartItemQuantity(productId, change) {
    const cartItem = cart.find(item => item.id == productId);
    
    if (!cartItem) return;
    
    const newQuantity = cartItem.quantity + change;
    
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    // Check stock availability
    fetch('data/products.json')
        .then(response => response.json())
        .then(allProducts => {
            const product = allProducts.find(p => p.id == productId);
            
            if (!product) return;
            
            if (newQuantity > cartItem.stock) {
                showToast(`Only ${cartItem.stock} items available in stock!`, 'warning');
                return;
            }
            
            // Update stock
            product.stock -= change;
            
            // Update cart
            cartItem.quantity = newQuantity;
            
            // Save changes
            saveCart();
            saveProducts(allProducts);
            
            // Update UI
            updateCartCount();
            updateCartDisplay();
            
            // Update product stock display
            updateProductStockDisplay(productId, product.stock);
        });
}

function saveCart() {
    localStorage.setItem('wafefit_cart', JSON.stringify(cart));
}

function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// ===== PRODUCT FUNCTIONS =====
function loadProducts() {
    fetch('data/products.json')
        .then(response => response.json())
        .then(data => {
            products = data;
            displayFeaturedProducts();
        })
        .catch(error => {
            console.error('Error loading products:', error);
            showToast('Error loading products', 'error');
        });
}

function displayFeaturedProducts() {
    const featuredContainer = document.getElementById('featuredProductsGrid');
    if (!featuredContainer) return;
    
    // Get 6 random products as featured
    const featuredProducts = [...products]
        .sort(() => Math.random() - 0.5)
        .slice(0, 6);
    
    featuredContainer.innerHTML = '';
    
    featuredProducts.forEach(product => {
        const productCard = createProductCard(product);
        featuredContainer.appendChild(productCard);
    });
}

function createProductCard(product) {
    const div = document.createElement('div');
    div.className = 'product-card';
    div.innerHTML = `
        ${product.discount ? `<div class="product-badge">${product.discount}% OFF</div>` : ''}
        <div class="product-image">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <div class="product-actions">
                <button class="action-btn" onclick="addToCart(${product.id})" title="Add to Cart">
                    <i class="fas fa-cart-plus"></i>
                </button>
                <button class="action-btn" onclick="toggleWishlist(${product.id})" title="Add to Wishlist">
                    <i class="far fa-heart"></i>
                </button>
                <button class="action-btn" onclick="quickView(${product.id})" title="Quick View">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
        <div class="product-info">
            <div class="product-category">${product.category}</div>
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description.substring(0, 60)}...</p>
            <div class="product-price">
                <span class="current-price">$${product.price.toFixed(2)}</span>
                ${product.originalPrice ? `<span class="original-price">$${product.originalPrice.toFixed(2)}</span>` : ''}
            </div>
            <div class="product-stock ${getStockClass(product.stock)}">
                ${getStockText(product.stock)}
            </div>
            <div class="rating">
                <div class="stars">
                    ${getStarRating(product.rating)}
                </div>
                <span class="rating-count">(${product.reviews})</span>
            </div>
            <button class="btn btn-primary btn-block" onclick="addToCart(${product.id})">
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `;
    return div;
}

function getStockClass(stock) {
    if (stock > 10) return 'in-stock';
    if (stock > 0) return 'low-stock';
    return 'out-stock';
}

function getStockText(stock) {
    if (stock > 10) return 'In Stock';
    if (stock > 0) return `Low Stock (${stock})`;
    return 'Out of Stock';
}

function getStarRating(rating) {
    let stars = '';
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
        if (i <= fullStars) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i === fullStars + 1 && hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

function updateProductStockDisplay(productId, stock) {
    // Update product stock indicators on the page
    document.querySelectorAll(`[data-product-id="${productId}"] .product-stock`).forEach(element => {
        element.className = `product-stock ${getStockClass(stock)}`;
        element.textContent = getStockText(stock);
    });
    
    // Disable add to cart button if out of stock
    document.querySelectorAll(`[data-product-id="${productId}"] .btn-primary`).forEach(button => {
        button.disabled = stock <= 0;
        button.innerHTML = stock <= 0 ? '<i class="fas fa-ban"></i> Out of Stock' : '<i class="fas fa-cart-plus"></i> Add to Cart';
    });
}

// ===== NAVIGATION FUNCTIONS =====
function initNavigation() {
    // Highlight current page in navigation
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.main-nav a').forEach(link => {
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function initMobileMenu() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNav = document.querySelector('.mobile-nav');
    
    if (mobileMenuBtn && mobileNav) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileNav.classList.toggle('active');
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!mobileNav.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mobileNav.classList.remove('active');
            }
        });
    }
}

// ===== COUNTDOWN TIMER =====
function initCountdownTimer() {
    const timerElement = document.querySelector('.timer');
    if (!timerElement) return;
    
    const hoursElement = document.getElementById('hours');
    const minutesElement = document.getElementById('minutes');
    const secondsElement = document.getElementById('seconds');
    
    let hours = parseInt(hoursElement.textContent) || 24;
    let minutes = parseInt(minutesElement.textContent) || 0;
    let seconds = parseInt(secondsElement.textContent) || 0;
    
    const timer = setInterval(() => {
        seconds--;
        
        if (seconds < 0) {
            seconds = 59;
            minutes--;
            
            if (minutes < 0) {
                minutes = 59;
                hours--;
                
                if (hours < 0) {
                    clearInterval(timer);
                    // Reset timer for next day
                    hours = 24;
                    minutes = 0;
                    seconds = 0;
                }
            }
        }
        
        hoursElement.textContent = hours.toString().padStart(2, '0');
        minutesElement.textContent = minutes.toString().padStart(2, '0');
        secondsElement.textContent = seconds.toString().padStart(2, '0');
    }, 1000);
}

// ===== QUICK VIEW MODAL =====
function initQuickView() {
    const modal = document.getElementById('quickViewModal');
    if (!modal) return;
    
    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeQuickView();
        }
    });
    
    // Close modal with escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeQuickView();
        }
    });
}

function quickView(productId) {
    fetch('data/products.json')
        .then(response => response.json())
        .then(allProducts => {
            const product = allProducts.find(p => p.id == productId);
            if (!product) return;
            
            const modal = document.getElementById('quickViewModal');
            if (!modal) {
                // Create modal if it doesn't exist
                createQuickViewModal(product);
            } else {
                updateQuickViewModal(product);
            }
            
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
}

function createQuickViewModal(product) {
    const modal = document.createElement('div');
    modal.id = 'quickViewModal';
    modal.className = 'quick-view-modal';
    modal.innerHTML = `
        <div class="quick-view-content">
            <button class="close-quick-view" onclick="closeQuickView()">
                <i class="fas fa-times"></i>
            </button>
            <div class="quick-view-body">
                <!-- Content will be loaded here -->
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    updateQuickViewModal(product);
}

function updateQuickViewModal(product) {
    const modalBody = document.querySelector('.quick-view-body');
    if (!modalBody) return;
    
    modalBody.innerHTML = `
        <div class="product-quick-view">
            <div class="product-images">
                <div class="main-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="thumbnails">
                    ${product.images ? product.images.map(img => `
                        <img src="${img}" alt="${product.name}" onclick="changeMainImage(this.src)">
                    `).join('') : ''}
                </div>
            </div>
            <div class="product-details">
                <h2>${product.name}</h2>
                <div class="product-category">${product.category}</div>
                <div class="product-price">
                    <span class="current-price">$${product.price.toFixed(2)}</span>
                    ${product.originalPrice ? `<span class="original-price">$${product.originalPrice.toFixed(2)}</span>` : ''}
                </div>
                <div class="rating">
                    <div class="stars">
                        ${getStarRating(product.rating)}
                    </div>
                    <span class="rating-count">${product.rating} (${product.reviews} reviews)</span>
                </div>
                <div class="product-stock ${getStockClass(product.stock)}">
                    ${getStockText(product.stock)}
                </div>
                <p class="product-description">${product.description}</p>
                
                <div class="product-options">
                    ${product.variants ? `
                        <div class="option-group">
                            <label>Size:</label>
                            <div class="option-buttons">
                                ${product.variants.sizes.map(size => `
                                    <button class="option-btn">${size}</button>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    
                    ${product.variants && product.variants.colors ? `
                        <div class="option-group">
                            <label>Color:</label>
                            <div class="option-buttons">
                                ${product.variants.colors.map(color => `
                                    <button class="option-btn color-btn" style="background-color: ${color}"></button>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
                
                <div class="quantity-selector">
                    <label>Quantity:</label>
                    <div class="quantity-control">
                        <button class="quantity-btn" onclick="updateQuantity(-1)">-</button>
                        <input type="number" id="quickViewQuantity" value="1" min="1" max="${product.stock}">
                        <button class="quantity-btn" onclick="updateQuantity(1)">+</button>
                    </div>
                </div>
                
                <div class="action-buttons">
                    <button class="btn btn-primary" onclick="addToCartFromQuickView(${product.id})">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    <button class="btn btn-outline" onclick="toggleWishlist(${product.id})">
                        <i class="far fa-heart"></i> Wishlist
                    </button>
                </div>
                
                <div class="product-meta">
                    <div class="meta-item">
                        <i class="fas fa-shipping-fast"></i>
                        <span>Free Shipping</span>
                    </div>
                    <div class="meta-item">
                        <i class="fas fa-shield-alt"></i>
                        <span>30-Day Returns</span>
                    </div>
                    <div class="meta-item">
                        <i class="fas fa-headset"></i>
                        <span>24/7 Support</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function closeQuickView() {
    const modal = document.getElementById('quickViewModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// ===== WISHLIST FUNCTIONS =====
function initWishlist() {
    let wishlist = JSON.parse(localStorage.getItem('wafefit_wishlist')) || [];
    updateWishlistCount();
}

function toggleWishlist(productId) {
    let wishlist = JSON.parse(localStorage.getItem('wafefit_wishlist')) || [];
    const productIndex = wishlist.findIndex(id => id == productId);
    
    if (productIndex === -1) {
        wishlist.push(productId);
        showToast('Added to wishlist', 'success');
    } else {
        wishlist.splice(productIndex, 1);
        showToast('Removed from wishlist', 'warning');
    }
    
    localStorage.setItem('wafefit_wishlist', JSON.stringify(wishlist));
    updateWishlistCount();
    updateWishlistIcons();
}

function updateWishlistCount() {
    const wishlist = JSON.parse(localStorage.getItem('wafefit_wishlist')) || [];
    const wishlistCountElements = document.querySelectorAll('.wishlist-count');
    
    wishlistCountElements.forEach(element => {
        element.textContent = wishlist.length;
        element.style.display = wishlist.length > 0 ? 'flex' : 'none';
    });
}

function updateWishlistIcons() {
    const wishlist = JSON.parse(localStorage.getItem('wafefit_wishlist')) || [];
    
    document.querySelectorAll('.action-btn .fa-heart').forEach(icon => {
        const productId = icon.closest('.action-btn').getAttribute('onclick').match(/\d+/)[0];
        if (wishlist.includes(parseInt(productId))) {
            icon.classList.remove('far');
            icon.classList.add('fas');
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
        }
    });
}

// ===== NOTIFICATION SYSTEM =====
function initNotifications() {
    // Check for any pending notifications
    const notifications = JSON.parse(localStorage.getItem('wafefit_notifications')) || [];
    
    if (notifications.length > 0) {
        notifications.forEach(notification => {
            showToast(notification.message, notification.type);
        });
        localStorage.removeItem('wafefit_notifications');
    }
}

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

// ===== USER FUNCTIONS =====
function updateUserUI() {
    const userElements = document.querySelectorAll('.user-name, .user-email');
    
    userElements.forEach(element => {
        if (element.classList.contains('user-name')) {
            element.textContent = currentUser.name;
        }
        if (element.classList.contains('user-email')) {
            element.textContent = currentUser.email;
        }
    });
}

// ===== CART SIDEBAR =====
function initCartSidebar() {
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    const closeBtn = document.querySelector('.close-cart');
    
    if (overlay) {
        overlay.addEventListener('click', closeCart);
    }
    
    if (closeBtn) {
        closeBtn.addEventListener('click', closeCart);
    }
    
    // Close with escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeCart();
        }
    });
}

function openCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    
    if (cartSidebar) {
        updateCartDisplay();
        cartSidebar.classList.add('active');
        
        if (overlay) {
            overlay.classList.add('active');
        }
        
        document.body.style.overflow = 'hidden';
    } else {
        // Redirect to cart page if sidebar doesn't exist
        window.location.href = 'cart.html';
    }
}

function closeCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('overlay');
    
    if (cartSidebar) {
        cartSidebar.classList.remove('active');
        
        if (overlay) {
            overlay.classList.remove('active');
        }
        
        document.body.style.overflow = '';
    }
}

function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some products to your cart</p>
                    <button class="btn btn-primary" onclick="closeCart(); window.location.href='products.html'">
                        Browse Products
                    </button>
                </div>
            `;
        } else {
            cartItems.innerHTML = '';
            cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-controls">
                            <button class="quantity-btn" onclick="updateCartItemQuantity(${item.id}, -1)">
                                <i class="fas fa-minus"></i>
                            </button>
                            <span class="cart-item-quantity">${item.quantity}</span>
                            <button class="quantity-btn" onclick="updateCartItemQuantity(${item.id}, 1)">
                                <i class="fas fa-plus"></i>
                            </button>
                            <button class="remove-item" onclick="removeFromCart(${item.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            });
        }
    }
    
    if (cartTotal) {
        cartTotal.textContent = `$${getCartTotal().toFixed(2)}`;
    }
}

// ===== UTILITY FUNCTIONS =====
function formatPrice(price) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(price);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ===== PRODUCTS DATA MANAGEMENT =====
function saveProducts(productsData) {
    // In a real app, this would be a server call
    // For now, we'll just update the local variable
    localStorage.setItem('wafefit_products_backup', JSON.stringify(productsData));
}

// ===== CHATBOT =====
function openChat() {
    window.location.href = 'chat.html';
}

// Add CSS for slideDown animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideDown {
        from {
            opacity: 1;
            transform: translate(-50%, 0);
        }
        to {
            opacity: 0;
            transform: translate(-50%, 100%);
        }
    }
    
    .empty-cart {
        text-align: center;
        padding: 60px 20px;
    }
    
    .empty-cart i {
        font-size: 4rem;
        color: var(--light-gray);
        margin-bottom: 20px;
    }
    
    .empty-cart h3 {
        margin-bottom: 10px;
        color: var(--dark-color);
    }
    
    .empty-cart p {
        color: var(--gray-color);
        margin-bottom: 30px;
    }
    
    .cart-item-controls {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-top: 10px;
    }
    
    .cart-item-quantity {
        min-width: 30px;
        text-align: center;
        font-weight: 600;
    }
`;
document.head.appendChild(style);