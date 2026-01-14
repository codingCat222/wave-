// ===== PRODUCTS PAGE FUNCTIONALITY =====

let allProducts = [];
let filteredProducts = [];
let currentPage = 1;
const productsPerPage = 8;
let currentFilters = {
    categories: ['equipment', 'apparel', 'supplements', 'accessories'],
    minPrice: 0,
    maxPrice: 1000,
    minRating: 0,
    stockStatus: ['in-stock']
};
let currentSort = 'default';
let searchQuery = '';

// Initialize products page
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('products.html')) {
        loadAllProducts();
        initFilters();
        initPriceSlider();
        checkURLParameters();
    }
});

// Load all products
function loadAllProducts() {
    showLoading(true);
    
    fetch('data/products.json')
        .then(response => response.json())
        .then(products => {
            allProducts = products;
            filteredProducts = [...products];
            
            // Check for URL parameters
            const urlParams = new URLSearchParams(window.location.search);
            const category = urlParams.get('category');
            const search = urlParams.get('search');
            
            if (category) {
                filterByCategory(category);
            } else if (search) {
                searchProductsFromURL(search);
            } else {
                applyFilters();
            }
            
            showLoading(false);
        })
        .catch(error => {
            console.error('Error loading products:', error);
            showNoResults();
            showLoading(false);
        });
}

// Initialize filters
function initFilters() {
    // Category filter checkboxes
    document.querySelectorAll('input[name="category"]').forEach(checkbox => {
        checkbox.addEventListener('change', updateCategoryFilters);
    });
    
    // Rating filter checkboxes
    document.querySelectorAll('input[name="rating"]').forEach(checkbox => {
        checkbox.addEventListener('change', updateRatingFilters);
    });
    
    // Stock filter checkboxes
    document.querySelectorAll('input[name="stock"]').forEach(checkbox => {
        checkbox.addEventListener('change', updateStockFilters);
    });
}

// Initialize price slider
function initPriceSlider() {
    const rangeInput = document.querySelectorAll(".range-input input");
    const priceInput = document.querySelectorAll(".price-input input");
    const progress = document.querySelector(".slider .progress");
    
    if (!rangeInput.length || !priceInput.length || !progress) return;
    
    let priceGap = 100;
    
    // Update price inputs when range slider changes
    rangeInput.forEach(input => {
        input.addEventListener("input", e => {
            let minVal = parseInt(rangeInput[0].value);
            let maxVal = parseInt(rangeInput[1].value);
            
            if (maxVal - minVal < priceGap) {
                if (e.target.className === "range-min") {
                    rangeInput[0].value = maxVal - priceGap;
                } else {
                    rangeInput[1].value = minVal + priceGap;
                }
            } else {
                priceInput[0].value = minVal;
                priceInput[1].value = maxVal;
                progress.style.left = (minVal / rangeInput[0].max) * 100 + "%";
                progress.style.right = 100 - (maxVal / rangeInput[1].max) * 100 + "%";
                
                // Update filters
                currentFilters.minPrice = minVal;
                currentFilters.maxPrice = maxVal;
            }
        });
    });
    
    // Update range slider when price inputs change
    priceInput.forEach(input => {
        input.addEventListener("input", e => {
            let minPrice = parseInt(priceInput[0].value);
            let maxPrice = parseInt(priceInput[1].value);
            
            if (maxPrice - minPrice >= priceGap && maxPrice <= 1000) {
                if (e.target.className === "input-min") {
                    rangeInput[0].value = minPrice;
                    progress.style.left = (minPrice / rangeInput[0].max) * 100 + "%";
                    currentFilters.minPrice = minPrice;
                } else {
                    rangeInput[1].value = maxPrice;
                    progress.style.right = 100 - (maxPrice / rangeInput[1].max) * 100 + "%";
                    currentFilters.maxPrice = maxPrice;
                }
            }
        });
    });
}

// Apply filters
function applyFilters() {
    showLoading(true);
    
    // Get selected categories
    const selectedCategories = [];
    document.querySelectorAll('input[name="category"]:checked').forEach(checkbox => {
        selectedCategories.push(checkbox.value);
    });
    
    // Get selected rating
    const selectedRatings = [];
    document.querySelectorAll('input[name="rating"]:checked').forEach(checkbox => {
        selectedRatings.push(parseInt(checkbox.value));
    });
    
    // Get selected stock status
    const selectedStock = [];
    document.querySelectorAll('input[name="stock"]:checked').forEach(checkbox => {
        selectedStock.push(checkbox.value);
    });
    
    // Update current filters
    currentFilters.categories = selectedCategories;
    currentFilters.minRating = selectedRatings.length > 0 ? Math.min(...selectedRatings) : 0;
    currentFilters.stockStatus = selectedStock;
    
    // Filter products
    filteredProducts = allProducts.filter(product => {
        // Category filter
        if (currentFilters.categories.length > 0 && !currentFilters.categories.includes(product.category)) {
            return false;
        }
        
        // Price filter
        if (product.price < currentFilters.minPrice || product.price > currentFilters.maxPrice) {
            return false;
        }
        
        // Rating filter
        if (currentFilters.minRating > 0 && product.rating < currentFilters.minRating) {
            return false;
        }
        
        // Stock filter
        const stockStatus = getStockStatus(product.stock);
        if (currentFilters.stockStatus.length > 0 && !currentFilters.stockStatus.includes(stockStatus)) {
            return false;
        }
        
        // Search filter
        if (searchQuery && !product.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
            !product.description.toLowerCase().includes(searchQuery.toLowerCase())) {
            return false;
        }
        
        return true;
    });
    
    // Apply sorting
    sortProducts(currentSort, true);
    
    // Update products count
    updateProductsCount();
    
    // Display products
    displayProducts();
    
    // Update pagination
    updatePagination();
    
    showLoading(false);
}

// Reset all filters
function resetFilters() {
    // Reset category checkboxes
    document.querySelectorAll('input[name="category"]').forEach(checkbox => {
        checkbox.checked = true;
    });
    
    // Reset rating checkboxes
    document.querySelectorAll('input[name="rating"]').forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Reset stock checkboxes
    document.querySelectorAll('input[name="stock"]').forEach(checkbox => {
        checkbox.checked = checkbox.value === 'in-stock';
    });
    
    // Reset price slider
    const rangeInput = document.querySelectorAll(".range-input input");
    const priceInput = document.querySelectorAll(".price-input input");
    const progress = document.querySelector(".slider .progress");
    
    if (rangeInput.length && priceInput.length && progress) {
        rangeInput[0].value = 0;
        rangeInput[1].value = 1000;
        priceInput[0].value = 0;
        priceInput[1].value = 1000;
        progress.style.left = "0%";
        progress.style.right = "0%";
    }
    
    // Reset current filters
    currentFilters = {
        categories: ['equipment', 'apparel', 'supplements', 'accessories'],
        minPrice: 0,
        maxPrice: 1000,
        minRating: 0,
        stockStatus: ['in-stock']
    };
    
    // Reset search
    searchQuery = '';
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = '';
    }
    
    // Reset sort
    currentSort = 'default';
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.value = 'default';
    }
    
    // Clear URL parameters
    window.history.replaceState({}, document.title, window.location.pathname);
    
    // Apply filters
    applyFilters();
}

// Update category filters
function updateCategoryFilters() {
    applyFilters();
}

// Update rating filters
function updateRatingFilters() {
    applyFilters();
}

// Update stock filters
function updateStockFilters() {
    applyFilters();
}

// Sort products
function sortProducts(sortType = null, internalCall = false) {
    if (!internalCall) {
        currentSort = document.getElementById('sortSelect').value;
    } else {
        currentSort = sortType || currentSort;
    }
    
    switch(currentSort) {
        case 'price-low':
            filteredProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            filteredProducts.sort((a, b) => b.price - a.price);
            break;
        case 'rating':
            filteredProducts.sort((a, b) => b.rating - a.rating);
            break;
        case 'newest':
            filteredProducts.sort((a, b) => b.id - a.id);
            break;
        case 'popular':
            filteredProducts.sort((a, b) => b.reviews - a.reviews);
            break;
        default:
            // Default sorting (by ID or whatever makes sense)
            filteredProducts.sort((a, b) => a.id - b.id);
    }
    
    if (!internalCall) {
        currentPage = 1;
        displayProducts();
        updatePagination();
    }
}

// Display products
function displayProducts() {
    const productsGrid = document.getElementById('productsGrid');
    const noResults = document.getElementById('noResults');
    
    if (!productsGrid) return;
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = '';
        if (noResults) {
            noResults.style.display = 'block';
        }
        return;
    }
    
    if (noResults) {
        noResults.style.display = 'none';
    }
    
    // Calculate pagination
    const startIndex = (currentPage - 1) * productsPerPage;
    const endIndex = startIndex + productsPerPage;
    const productsToShow = filteredProducts.slice(startIndex, endIndex);
    
    // Clear grid
    productsGrid.innerHTML = '';
    
    // Display products
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card for products page
function createProductCard(product) {
    const div = document.createElement('div');
    div.className = 'product-card';
    div.setAttribute('data-product-id', product.id);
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
            <h3 class="product-title">
                <a href="product-detail.html?id=${product.id}">${product.name}</a>
            </h3>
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
            <button class="btn btn-primary btn-block" onclick="addToCart(${product.id})" ${product.stock <= 0 ? 'disabled' : ''}>
                <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
        </div>
    `;
    return div;
}

// Get stock status
function getStockStatus(stock) {
    if (stock > 10) return 'in-stock';
    if (stock > 0) return 'low-stock';
    return 'out-of-stock';
}

// Get stock class
function getStockClass(stock) {
    return getStockStatus(stock);
}

// Get stock text
function getStockText(stock) {
    if (stock > 10) return 'In Stock';
    if (stock > 0) return `Low Stock (${stock})`;
    return 'Out of Stock';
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

// Update products count
function updateProductsCount() {
    const productsCount = document.getElementById('productsCount');
    if (productsCount) {
        productsCount.textContent = `${filteredProducts.length} Products`;
    }
}

// Update pagination
function updatePagination() {
    const pagination = document.getElementById('pagination');
    if (!pagination) return;
    
    const totalPages = Math.ceil(filteredProducts.length / productsPerPage);
    
    if (totalPages <= 1) {
        pagination.style.display = 'none';
        return;
    }
    
    pagination.style.display = 'flex';
    
    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <a href="#" class="page-link prev ${currentPage === 1 ? 'disabled' : ''}" onclick="changePage(${currentPage - 1})">
            <i class="fas fa-chevron-left"></i>
        </a>
    `;
    
    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <a href="#" class="page-link ${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">
                ${i}
            </a>
        `;
    }
    
    // Next button
    paginationHTML += `
        <a href="#" class="page-link next ${currentPage === totalPages ? 'disabled' : ''}" onclick="changePage(${currentPage + 1})">
            <i class="fas fa-chevron-right"></i>
        </a>
    `;
    
    pagination.innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
    if (page < 1 || page > Math.ceil(filteredProducts.length / productsPerPage)) return;
    
    currentPage = page;
    displayProducts();
    updatePagination();
    
    // Scroll to top of products grid
    const productsGrid = document.getElementById('productsGrid');
    if (productsGrid) {
        productsGrid.scrollIntoView({ behavior: 'smooth' });
    }
}

// Show loading spinner
function showLoading(show) {
    const loadingSpinner = document.getElementById('loadingSpinner');
    if (loadingSpinner) {
        loadingSpinner.style.display = show ? 'flex' : 'none';
    }
}

// Show no results message
function showNoResults() {
    const noResults = document.getElementById('noResults');
    const productsGrid = document.getElementById('productsGrid');
    
    if (noResults) {
        noResults.style.display = 'block';
    }
    
    if (productsGrid) {
        productsGrid.innerHTML = '';
    }
    
    const pagination = document.getElementById('pagination');
    if (pagination) {
        pagination.style.display = 'none';
    }
}

// Search products
function searchProducts(event) {
    if (event) event.preventDefault();
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchQuery = searchInput.value.trim();
        currentPage = 1;
        applyFilters();
        
        // Update URL with search parameter
        const url = new URL(window.location);
        if (searchQuery) {
            url.searchParams.set('search', searchQuery);
        } else {
            url.searchParams.delete('search');
        }
        window.history.pushState({}, '', url);
    }
}

// Search products from URL
function searchProductsFromURL(query) {
    searchQuery = query;
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.value = query;
    }
    currentPage = 1;
    applyFilters();
}

// Filter by category
function filterByCategory(category) {
    // Set category checkboxes
    document.querySelectorAll('input[name="category"]').forEach(checkbox => {
        checkbox.checked = checkbox.value === category;
    });
    
    // Update URL
    const url = new URL(window.location);
    url.searchParams.set('category', category);
    window.history.pushState({}, '', url);
    
    // Apply filters
    applyFilters();
}

// Check URL parameters
function checkURLParameters() {
    const urlParams = new URLSearchParams(window.location.search);
    
    // Check for category parameter
    const category = urlParams.get('category');
    if (category) {
        filterByCategory(category);
    }
    
    // Check for search parameter
    const search = urlParams.get('search');
    if (search) {
        searchProductsFromURL(search);
    }
}

// Add to cart from products page
function addToCartFromProducts(productId, quantity = 1) {
    addToCart(productId, quantity);
}

// Quick view from products page
function quickViewFromProducts(productId) {
    quickView(productId);
}

// Initialize mobile menu for products page
function initProductsMobileMenu() {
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

// Add event listener for mobile menu on products page
if (window.location.pathname.includes('products.html')) {
    document.addEventListener('DOMContentLoaded', function() {
        initProductsMobileMenu();
    });
}

// Export functions for use in other files
window.filterByCategory = filterByCategory;
window.searchProducts = searchProducts;
window.applyFilters = applyFilters;
window.resetFilters = resetFilters;
window.sortProducts = sortProducts;
window.addToCartFromProducts = addToCartFromProducts;
window.quickViewFromProducts = quickViewFromProducts;