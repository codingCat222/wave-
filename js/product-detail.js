// ===== PRODUCT DETAIL PAGE FUNCTIONALITY =====

let currentProduct = null;
let selectedColor = null;
let selectedSize = null;
let quantity = 1;

// Initialize product detail page
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('product-detail.html')) {
        loadProductDetail();
        initMobileMenu();
        initTabs();
        initQuantitySelector();
    }
});

// Load product detail
function loadProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        window.location.href = 'products.html';
        return;
    }
    
    fetch('data/products.json')
        .then(response => response.json())
        .then(products => {
            const product = products.find(p => p.id == productId);
            
            if (!product) {
                window.location.href = 'products.html';
                return;
            }
            
            currentProduct = product;
            displayProductDetail(product);
            loadRelatedProducts(product);
            updateBreadcrumb(product.name);
        })
        .catch(error => {
            console.error('Error loading product:', error);
            window.location.href = 'products.html';
        });
}

// Display product detail
function displayProductDetail(product) {
    displayProductGallery(product);
    displayProductInfo(product);
    displayProductDescription(product);
    displayProductFeatures(product);
    displayProductSpecifications(product);
    displayProductReviews(product);
}

// Display product gallery
function displayProductGallery(product) {
    const gallery = document.getElementById('productGallery');
    if (!gallery) return;
    
    const images = product.images || [product.image];
    
    gallery.innerHTML = `
        <div class="main-image">
            <img id="mainProductImage" src="${images[0]}" alt="${product.name}">
        </div>
        <div class="thumbnail-images">
            ${images.map((img, index) => `
                <div class="thumbnail ${index === 0 ? 'active' : ''}" onclick="changeProductImage('${img}', this)">
                    <img src="${img}" alt="${product.name}">
                </div>
            `).join('')}
        </div>
    `;
}

// Display product info
function displayProductInfo(product) {
    const info = document.getElementById('productInfo');
    if (!info) return;
    
    info.innerHTML = `
        <div class="product-brand">${product.brand || 'Wafefit'}</div>
        <h1 class="product-title">${product.name}</h1>
        
        <div class="product-rating">
            <div class="stars">
                ${getStarRating(product.rating)}
            </div>
            <span class="review-count">${product.rating} (${product.reviews} reviews)</span>
        </div>
        
        <div class="product-price">
            <span class="current-price">$${product.price.toFixed(2)}</span>
            ${product.originalPrice ? `
                <span class="original-price">$${product.originalPrice.toFixed(2)}</span>
                ${product.discount ? `<span class="discount-badge">${product.discount}% OFF</span>` : ''}
            ` : ''}
        </div>
        
        <div class="product-stock ${getStockClass(product.stock)}">
            ${getStockText(product.stock)}
        </div>
        
        <p class="product-description">${product.description}</p>
        
        <div class="product-features">
            <h3>Key Features:</h3>
            <ul class="features-list">
                ${(product.features || []).map(feature => `
                    <li><i class="fas fa-check"></i> ${feature}</li>
                `).join('')}
            </ul>
        </div>
        
        ${product.variants ? `
            <div class="product-options">
                ${product.variants.colors && product.variants.colors.length > 0 ? `
                    <div class="option-group">
                        <label>Color:</label>
                        <div class="option-buttons">
                            ${product.variants.colors.map((color, index) => `
                                <button class="option-btn color-btn ${index === 0 ? 'active' : ''}" 
                                        style="background-color: ${color}"
                                        onclick="selectColor('${color}', this)"
                                        title="Color ${index + 1}"></button>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                
                ${product.variants.sizes && product.variants.sizes.length > 0 ? `
                    <div class="option-group">
                        <label>Size:</label>
                        <div class="option-buttons">
                            ${product.variants.sizes.map((size, index) => `
                                <button class="option-btn ${index === 0 ? 'active' : ''}" 
                                        onclick="selectSize('${size}', this)">
                                    ${size}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        ` : ''}
        
        <div class="quantity-selector">
            <label>Quantity:</label>
            <div class="quantity-control">
                <button class="quantity-btn" onclick="updateQuantity(-1)">-</button>
                <input type="number" class="quantity-input" id="quantityInput" value="1" min="1" max="${product.stock}">
                <button class="quantity-btn" onclick="updateQuantity(1)">+</button>
            </div>
        </div>
        
        <div class="action-buttons">
            <button class="btn btn-primary" onclick="addToCartFromDetail(${product.id})" ${product.stock <= 0 ? 'disabled' : ''}>
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
            <button class="btn btn-secondary wishlist-btn" onclick="toggleWishlist(${product.id})">
                <i class="far fa-heart"></i>
            </button>
            <button class="btn btn-outline" onclick="buyNow(${product.id})" ${product.stock <= 0 ? 'disabled' : ''}>
                Buy Now
            </button>
        </div>
        
        <div class="product-meta">
            <div class="meta-item">
                <i class="fas fa-shipping-fast"></i>
                <div>
                    <strong>Free Shipping</strong>
                    <p>On orders over $50</p>
                </div>
            </div>
            <div class="meta-item">
                <i class="fas fa-shield-alt"></i>
                <div>
                    <strong>30-Day Returns</strong>
                    <p>Money back guarantee</p>
                </div>
            </div>
            <div class="meta-item">
                <i class="fas fa-headset"></i>
                <div>
                    <strong>24/7 Support</strong>
                    <p>Dedicated support</p>
                </div>
            </div>
        </div>
    `;
    
    // Initialize selected variants
    if (product.variants) {
        if (product.variants.colors && product.variants.colors.length > 0) {
            selectedColor = product.variants.colors[0];
        }
        if (product.variants.sizes && product.variants.sizes.length > 0) {
            selectedSize = product.variants.sizes[0];
        }
    }
    
    // Initialize quantity input event
    const quantityInput = document.getElementById('quantityInput');
    if (quantityInput) {
        quantityInput.addEventListener('change', function() {
            quantity = parseInt(this.value) || 1;
            if (quantity < 1) quantity = 1;
            if (quantity > product.stock) quantity = product.stock;
            this.value = quantity;
        });
    }
}

// Display product description
function displayProductDescription(product) {
    const tab = document.getElementById('descriptionTab');
    if (!tab) return;
    
    tab.innerHTML = `
        <h3>Product Description</h3>
        <p>${product.description}</p>
        
        ${product.longDescription ? `
            <p>${product.longDescription}</p>
        ` : ''}
        
        <h4>Benefits:</h4>
        <ul>
            <li>Enhances workout performance</li>
            <li>Premium quality materials</li>
            <li>Designed for durability</li>
            <li>User-friendly design</li>
        </ul>
    `;
}

// Display product features
function displayProductFeatures(product) {
    const tab = document.getElementById('featuresTab');
    if (!tab) return;
    
    tab.innerHTML = `
        <h3>Product Features</h3>
        <ul class="features-list">
            ${(product.features || []).map(feature => `
                <li><i class="fas fa-check"></i> ${feature}</li>
            `).join('')}
        </ul>
        
        <h4>Additional Information:</h4>
        <ul>
            <li><strong>Brand:</strong> ${product.brand || 'Wafefit'}</li>
            <li><strong>SKU:</strong> ${product.sku || 'N/A'}</li>
            <li><strong>Category:</strong> ${product.category}</li>
            <li><strong>Weight:</strong> ${product.weight || 'Varies by size'}</li>
            <li><strong>Dimensions:</strong> ${product.dimensions || 'N/A'}</li>
        </ul>
    `;
}

// Display product specifications
function displayProductSpecifications(product) {
    const tab = document.getElementById('specificationsTab');
    if (!tab) return;
    
    tab.innerHTML = `
        <h3>Technical Specifications</h3>
        <table class="specifications-table">
            <tr>
                <th>Specification</th>
                <th>Details</th>
            </tr>
            <tr>
                <td>Material</td>
                <td>${product.material || 'High-quality materials'}</td>
            </tr>
            <tr>
                <td>Color Options</td>
                <td>${product.variants?.colors?.length || 1} colors available</td>
            </tr>
            <tr>
                <td>Size Options</td>
                <td>${product.variants?.sizes?.length || 1} sizes available</td>
            </tr>
            <tr>
                <td>Warranty</td>
                <td>${product.warranty || '1 Year'}</td>
            </tr>
            <tr>
                <td>Country of Origin</td>
                <td>${product.origin || 'USA'}</td>
            </tr>
        </table>
    `;
}

// Display product reviews
function displayProductReviews(product) {
    const tab = document.getElementById('reviewsTab');
    if (!tab) return;
    
    // Sample reviews data
    const reviews = [
        {
            id: 1,
            name: "John Smith",
            rating: 5,
            date: "2024-01-15",
            comment: "Excellent product! Exceeded my expectations. Highly recommended for serious fitness enthusiasts."
        },
        {
            id: 2,
            name: "Sarah Johnson",
            rating: 4,
            date: "2024-01-10",
            comment: "Great quality and value for money. The product arrived on time and works perfectly."
        },
        {
            id: 3,
            name: "Mike Brown",
            rating: 5,
            date: "2024-01-05",
            comment: "Best purchase I've made this year. The quality is outstanding and it's very durable."
        }
    ];
    
    // Calculate average rating
    const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    
    // Calculate rating distribution
    const ratingDistribution = [0, 0, 0, 0, 0];
    reviews.forEach(review => {
        ratingDistribution[review.rating - 1]++;
    });
    
    tab.innerHTML = `
        <div class="reviews-section">
            <div class="review-summary">
                <div class="average-rating">
                    <div class="rating-number">${averageRating.toFixed(1)}</div>
                    <div class="rating-stars">
                        ${getStarRating(averageRating)}
                    </div>
                    <div class="rating-count">${reviews.length} reviews</div>
                </div>
                
                <div class="rating-bars">
                    ${[5, 4, 3, 2, 1].map(stars => `
                        <div class="rating-bar">
                            <div class="bar-label">${stars} stars</div>
                            <div class="bar">
                                <div class="bar-fill" style="width: ${(ratingDistribution[stars-1] / reviews.length) * 100}%"></div>
                            </div>
                            <div class="bar-count">${ratingDistribution[stars-1]}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="review-list">
                <h3>Customer Reviews</h3>
                ${reviews.map(review => `
                    <div class="review-card">
                        <div class="review-header">
                            <div class="reviewer-info">
                                <div class="reviewer-avatar">
                                    ${review.name.charAt(0)}
                                </div>
                                <div>
                                    <div class="reviewer-name">${review.name}</div>
                                    <div class="review-date">${formatDate(review.date)}</div>
                                </div>
                            </div>
                            <div class="review-rating">
                                ${getStarRating(review.rating)}
                            </div>
                        </div>
                        <div class="review-content">
                            <p>${review.comment}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <div class="add-review">
                <h3>Write a Review</h3>
                <form id="reviewForm" onsubmit="submitReview(event)">
                    <div class="form-group">
                        <label for="reviewRating">Your Rating:</label>
                        <div class="rating-input">
                            ${[1, 2, 3, 4, 5].map(star => `
                                <i class="far fa-star" data-rating="${star}" onclick="setRating(${star})"></i>
                            `).join('')}
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="reviewName">Name:</label>
                        <input type="text" id="reviewName" required>
                    </div>
                    <div class="form-group">
                        <label for="reviewComment">Comment:</label>
                        <textarea id="reviewComment" rows="4" required></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Submit Review</button>
                </form>
            </div>
        </div>
    `;
    
    // Initialize rating stars for review form
    initReviewRating();
}

// Load related products
function loadRelatedProducts(product) {
    const relatedContainer = document.getElementById('relatedProducts');
    if (!relatedContainer) return;
    
    fetch('data/products.json')
        .then(response => response.json())
        .then(products => {
            // Get products from same category, excluding current product
            const relatedProducts = products
                .filter(p => p.category === product.category && p.id !== product.id)
                .slice(0, 4);
            
            if (relatedProducts.length === 0) {
                relatedContainer.innerHTML = '<p>No related products found.</p>';
                return;
            }
            
            relatedContainer.innerHTML = '';
            relatedProducts.forEach(relatedProduct => {
                const productCard = createRelatedProductCard(relatedProduct);
                relatedContainer.appendChild(productCard);
            });
        })
        .catch(error => {
            console.error('Error loading related products:', error);
        });
}

// Create related product card
function createRelatedProductCard(product) {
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

// Initialize tabs
function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('onclick').match(/'([^']+)'/)[1];
            switchTab(tabId);
        });
    });
}

// Switch tab
function switchTab(tabId) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Update tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Activate selected tab
    document.querySelector(`[onclick*="${tabId}"]`).classList.add('active');
    document.getElementById(`${tabId}Tab`).classList.add('active');
}

// Initialize quantity selector
function initQuantitySelector() {
    const quantityInput = document.getElementById('quantityInput');
    if (quantityInput) {
        quantityInput.addEventListener('change', function() {
            quantity = parseInt(this.value) || 1;
            if (quantity < 1) quantity = 1;
            if (quantity > (currentProduct?.stock || 1)) quantity = currentProduct?.stock || 1;
            this.value = quantity;
        });
    }
}

// Update quantity
function updateQuantity(change) {
    const quantityInput = document.getElementById('quantityInput');
    if (!quantityInput || !currentProduct) return;
    
    let newQuantity = parseInt(quantityInput.value) + change;
    
    if (newQuantity < 1) newQuantity = 1;
    if (newQuantity > currentProduct.stock) newQuantity = currentProduct.stock;
    
    quantity = newQuantity;
    quantityInput.value = quantity;
}

// Change product image
function changeProductImage(imageSrc, thumbnail) {
    const mainImage = document.getElementById('mainProductImage');
    if (mainImage) {
        mainImage.src = imageSrc;
    }
    
    // Update active thumbnail
    document.querySelectorAll('.thumbnail').forEach(thumb => {
        thumb.classList.remove('active');
    });
    thumbnail.classList.add('active');
}

// Select color
function selectColor(color, button) {
    selectedColor = color;
    
    // Update active button
    document.querySelectorAll('.color-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    button.classList.add('active');
}

// Select size
function selectSize(size, button) {
    selectedSize = size;
    
    // Update active button
    document.querySelectorAll('.option-btn:not(.color-btn)').forEach(btn => {
        btn.classList.remove('active');
    });
    button.classList.add('active');
}

// Add to cart from detail page
function addToCartFromDetail(productId) {
    const variant = {
        color: selectedColor,
        size: selectedSize
    };
    
    addToCart(productId, quantity, variant);
}

// Buy now
function buyNow(productId) {
    addToCartFromDetail(productId);
    window.location.href = 'checkout.html';
}

// Submit review
function submitReview(event) {
    event.preventDefault();
    
    const rating = document.querySelectorAll('.rating-input i.fas').length;
    const name = document.getElementById('reviewName').value;
    const comment = document.getElementById('reviewComment').value;
    
    if (!rating || !name || !comment) {
        alert('Please fill all fields and provide a rating.');
        return;
    }
    
    // In a real app, this would be sent to a server
    showToast('Review submitted successfully!', 'success');
    
    // Reset form
    event.target.reset();
    resetReviewRating();
}

// Initialize review rating
function initReviewRating() {
    const stars = document.querySelectorAll('.rating-input i');
    stars.forEach(star => {
        star.addEventListener('click', function() {
            const rating = parseInt(this.getAttribute('data-rating'));
            setRating(rating);
        });
    });
}

// Set rating for review
function setRating(rating) {
    const stars = document.querySelectorAll('.rating-input i');
    
    stars.forEach((star, index) => {
        if (index < rating) {
            star.classList.remove('far');
            star.classList.add('fas');
        } else {
            star.classList.remove('fas');
            star.classList.add('far');
        }
    });
}

// Reset review rating
function resetReviewRating() {
    const stars = document.querySelectorAll('.rating-input i');
    stars.forEach(star => {
        star.classList.remove('fas');
        star.classList.add('far');
    });
}

// Get star rating HTML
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

// Get stock class
function getStockClass(stock) {
    if (stock > 10) return 'in-stock';
    if (stock > 0) return 'low-stock';
    return 'out-stock';
}

// Get stock text
function getStockText(stock) {
    if (stock > 10) return 'In Stock';
    if (stock > 0) return `Low Stock (${stock})`;
    return 'Out of Stock';
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Update breadcrumb
function updateBreadcrumb(productName) {
    const breadcrumb = document.getElementById('productNameBreadcrumb');
    if (breadcrumb) {
        breadcrumb.textContent = productName;
    }
}

// Initialize mobile menu for product detail page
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
window.changeProductImage = changeProductImage;
window.selectColor = selectColor;
window.selectSize = selectSize;
window.updateQuantity = updateQuantity;
window.addToCartFromDetail = addToCartFromDetail;
window.buyNow = buyNow;
window.switchTab = switchTab;
window.setRating = setRating;
window.submitReview = submitReview;