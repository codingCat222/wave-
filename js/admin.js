// ===== ADMIN PANEL FUNCTIONALITY =====

let isAdminLoggedIn = false;
let currentAdminSection = 'dashboard';
// let products = [];
let adminProducts = [];
let orders = [];
let customers = [];
let currentProductPage = 1;
let currentOrderPage = 1;
const itemsPerPage = 10;

// Admin credentials (in production, this should be handled server-side)
const ADMIN_CREDENTIALS = {
    username: 'admin',
    password: 'wafefit2024'
};

// Initialize admin panel
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('admin.html')) {
        checkAdminLogin();
        initAdmin();
    }
});

// Check if admin is logged in
function checkAdminLogin() {
    const adminSession = localStorage.getItem('wafefit_admin_session');
    if (adminSession) {
        try {
            const session = JSON.parse(adminSession);
            if (session.loggedIn && session.expiry > Date.now()) {
                isAdminLoggedIn = true;
                showAdminDashboard();
            } else {
                localStorage.removeItem('wafefit_admin_session');
                showAdminLogin();
            }
        } catch (e) {
            localStorage.removeItem('wafefit_admin_session');
            showAdminLogin();
        }
    } else {
        showAdminLogin();
    }
}

// Initialize admin functionality
function initAdmin() {
    // Load data
    loadProducts();
    loadOrders();
    loadCustomers();
    
    // Initialize event listeners
    initAdminEventListeners();
}

// Show admin login page
function showAdminLogin() {
    document.getElementById('adminLoginPage').style.display = 'block';
    document.getElementById('adminDashboard').classList.add('hidden');
}

// Show admin dashboard
function showAdminDashboard() {
    document.getElementById('adminLoginPage').style.display = 'none';
    document.getElementById('adminDashboard').classList.remove('hidden');
    
    // Load dashboard data
    loadDashboardData();
}

// Admin login
function adminLogin(event) {
    if (event) event.preventDefault();
    
    const username = document.getElementById('adminUsername').value.trim();
    const password = document.getElementById('adminPassword').value.trim();
    
    // Validate credentials
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        // Create session
        const session = {
            loggedIn: true,
            username: username,
            loginTime: Date.now(),
            expiry: Date.now() + (8 * 60 * 60 * 1000) // 8 hours
        };
        
        localStorage.setItem('wafefit_admin_session', JSON.stringify(session));
        
        // Update admin name in UI
        document.getElementById('adminGreeting').textContent = username;
        document.getElementById('adminName').textContent = username;
        document.getElementById('adminAvatar').textContent = username.charAt(0).toUpperCase();
        
        isAdminLoggedIn = true;
        showAdminDashboard();
        
        // Clear form
        document.getElementById('adminUsername').value = '';
        document.getElementById('adminPassword').value = '';
        
        showAdminToast('Login successful!', 'success');
    } else {
        showAdminToast('Invalid credentials', 'error');
    }
}

// Admin logout
function adminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('wafefit_admin_session');
        isAdminLoggedIn = false;
        showAdminLogin();
        showAdminToast('Logged out successfully', 'success');
    }
}

// Initialize admin event listeners
function initAdminEventListeners() {
    // Handle session expiry
    setInterval(() => {
        const session = localStorage.getItem('wafefit_admin_session');
        if (session) {
            try {
                const data = JSON.parse(session);
                if (data.expiry < Date.now()) {
                    adminLogout();
                }
            } catch (e) {
                // Invalid session
            }
        }
    }, 60000); // Check every minute
}

// Load products for admin
function loadProducts() {
    showLoading(true);
    
    // Try to load from localStorage first
    const savedProducts = localStorage.getItem('wafefit_products');
    if (savedProducts) {
        products = JSON.parse(savedProducts);
        displayProductsTable();
    } else {
        // Load from JSON file
        fetch('data/products.json')
            .then(response => response.json())
            .then(data => {
                products = data;
                localStorage.setItem('wafefit_products', JSON.stringify(products));
                displayProductsTable();
            })
            .catch(error => {
                console.error('Error loading products:', error);
                showAdminToast('Error loading products', 'error');
            })
            .finally(() => {
                showLoading(false);
            });
    }
}

// Load orders for admin
function loadOrders() {
    // Load from localStorage
    const savedOrders = localStorage.getItem('wafefit_admin_orders');
    if (savedOrders) {
        orders = JSON.parse(savedOrders);
        displayOrdersTable();
    } else {
        orders = [];
        displayOrdersTable();
    }
}

// Load customers for admin
function loadCustomers() {
    // This would typically come from a database
    // For now, extract from orders
    const savedOrders = localStorage.getItem('wafefit_admin_orders');
    if (savedOrders) {
        const allOrders = JSON.parse(savedOrders);
        customers = [];
        
        allOrders.forEach(order => {
            if (order.customer) {
                // Check if customer already exists
                const existingCustomer = customers.find(c => 
                    c.email === order.customer.email
                );
                
                if (!existingCustomer) {
                    customers.push({
                        id: 'CUST' + Date.now() + Math.floor(Math.random() * 1000),
                        name: `${order.customer.firstName} ${order.customer.lastName}`,
                        email: order.customer.email,
                        phone: order.customer.phone,
                        totalOrders: 1,
                        totalSpent: order.total,
                        firstOrder: order.date,
                        lastOrder: order.date
                    });
                } else {
                    existingCustomer.totalOrders++;
                    existingCustomer.totalSpent += order.total;
                    existingCustomer.lastOrder = order.date;
                }
            }
        });
    }
}

// Load dashboard data
function loadDashboardData() {
    showLoading(true);
    
    // Load all data
    Promise.all([
        loadProducts(),
        loadOrders(),
        loadCustomers()
    ]).then(() => {
        updateDashboardStats();
        updateRecentOrdersTable();
        updateLowStockTable();
        initSalesChart();
        showLoading(false);
    }).catch(error => {
        console.error('Error loading dashboard data:', error);
        showLoading(false);
    });
}

// Update dashboard statistics
function updateDashboardStats() {
    const statsContainer = document.getElementById('dashboardStats');
    if (!statsContainer) return;
    
    // Calculate stats
    const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const totalCustomers = customers.length;
    const totalProducts = products.length;
    
    // Calculate today's sales
    const today = new Date().toISOString().split('T')[0];
    const todaySales = orders
        .filter(order => order.date.split('T')[0] === today)
        .reduce((sum, order) => sum + order.total, 0);
    
    // Calculate average order value
    const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    
    statsContainer.innerHTML = `
        <div class="stat-card">
            <div class="stat-header">
                <h3>Today's Sales</h3>
                <div class="stat-icon sales">
                    <i class="fas fa-dollar-sign"></i>
                </div>
            </div>
            <div class="stat-content">
                <h3>$${todaySales.toFixed(2)}</h3>
                <p>Total revenue today</p>
                <div class="stat-change positive">
                    <i class="fas fa-arrow-up"></i>
                    <span>12% from yesterday</span>
                </div>
            </div>
        </div>
        
        <div class="stat-card">
            <div class="stat-header">
                <h3>Total Orders</h3>
                <div class="stat-icon orders">
                    <i class="fas fa-shopping-cart"></i>
                </div>
            </div>
            <div class="stat-content">
                <h3>${totalOrders}</h3>
                <p>All-time orders</p>
                <div class="stat-change positive">
                    <i class="fas fa-arrow-up"></i>
                    <span>8% from last month</span>
                </div>
            </div>
        </div>
        
        <div class="stat-card">
            <div class="stat-header">
                <h3>Total Customers</h3>
                <div class="stat-icon users">
                    <i class="fas fa-users"></i>
                </div>
            </div>
            <div class="stat-content">
                <h3>${totalCustomers}</h3>
                <p>Registered customers</p>
                <div class="stat-change positive">
                    <i class="fas fa-arrow-up"></i>
                    <span>5% from last month</span>
                </div>
            </div>
        </div>
        
        <div class="stat-card">
            <div class="stat-header">
                <h3>Products</h3>
                <div class="stat-icon revenue">
                    <i class="fas fa-box"></i>
                </div>
            </div>
            <div class="stat-content">
                <h3>${totalProducts}</h3>
                <p>Active products</p>
                <div class="stat-change negative">
                    <i class="fas fa-arrow-down"></i>
                    <span>2 low stock</span>
                </div>
            </div>
        </div>
    `;
}

// Update recent orders table
function updateRecentOrdersTable() {
    const tableBody = document.getElementById('recentOrdersTable');
    if (!tableBody) return;
    
    // Get recent orders (last 10)
    const recentOrders = [...orders]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);
    
    tableBody.innerHTML = '';
    
    recentOrders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.customer?.firstName || 'Guest'} ${order.customer?.lastName || ''}</td>
            <td>${formatDate(order.date)}</td>
            <td>$${order.total.toFixed(2)}</td>
            <td>
                <span class="status-badge status-${order.status}">
                    ${order.status}
                </span>
            </td>
            <td>
                <button class="btn btn-text btn-small" onclick="viewOrder('${order.id}')">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-text btn-small" onclick="updateOrderStatus('${order.id}')">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Update low stock table
function updateLowStockTable() {
    const tableBody = document.getElementById('lowStockTable');
    if (!tableBody) return;
    
    // Get low stock products (stock < 10)
    const lowStockProducts = products.filter(product => product.stock < 10);
    
    tableBody.innerHTML = '';
    
    lowStockProducts.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${product.image}" alt="${product.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">
                    <span>${product.name}</span>
                </div>
            </td>
            <td>${product.sku || 'N/A'}</td>
            <td>${product.category}</td>
            <td>
                <span class="stock-badge ${product.stock <= 5 ? 'danger' : 'warning'}">
                    ${product.stock}
                </span>
            </td>
            <td>${product.stock <= 5 ? 'Critical' : 'Low'}</td>
            <td>
                <button class="btn btn-text btn-small" onclick="updateProductStock('${product.id}')">
                    <i class="fas fa-edit"></i> Update
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Initialize sales chart
function initSalesChart() {
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;
    
    // Get sales data for last 7 days
    const salesData = getSalesData(7);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: salesData.labels,
            datasets: [{
                label: 'Sales ($)',
                data: salesData.data,
                borderColor: '#2E5BFF',
                backgroundColor: 'rgba(46, 91, 255, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        drawBorder: false
                    },
                    ticks: {
                        callback: function(value) {
                            return '$' + value;
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// Get sales data for specified days
function getSalesData(days = 7) {
    const labels = [];
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toISOString().split('T')[0];
        
        // Calculate sales for this date
        const daySales = orders
            .filter(order => order.date.split('T')[0] === dateString)
            .reduce((sum, order) => sum + order.total, 0);
        
        labels.push(formatDate(dateString, 'short'));
        data.push(daySales);
    }
    
    return { labels, data };
}

// Display products table
function displayProductsTable() {
    const tableBody = document.getElementById('productsTable');
    const productsCount = document.getElementById('productsCount');
    const pageInfo = document.getElementById('productsPageInfo');
    
    if (!tableBody) return;
    
    // Calculate pagination
    const startIndex = (currentProductPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const productsToShow = products.slice(startIndex, endIndex);
    const totalPages = Math.ceil(products.length / itemsPerPage);
    
    // Update counts
    if (productsCount) {
        productsCount.textContent = `${products.length} products`;
    }
    
    if (pageInfo) {
        pageInfo.textContent = `Page ${currentProductPage} of ${totalPages}`;
    }
    
    // Clear table
    tableBody.innerHTML = '';
    
    // Add products
    productsToShow.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <input type="checkbox" class="product-checkbox" value="${product.id}">
            </td>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${product.image}" alt="${product.name}" 
                         style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;">
                    <div>
                        <div style="font-weight: 600;">${product.name}</div>
                        <div style="font-size: 12px; color: var(--gray-color);">${product.sku || 'N/A'}</div>
                    </div>
                </div>
            </td>
            <td>
                <span class="category-badge">${product.category}</span>
            </td>
            <td>$${product.price.toFixed(2)}</td>
            <td>
                <span class="stock-badge ${getStockBadgeClass(product.stock)}">
                    ${product.stock}
                </span>
            </td>
            <td>
                <span class="status-badge ${product.stock > 0 ? 'status-active' : 'status-inactive'}">
                    ${product.stock > 0 ? 'Active' : 'Out of Stock'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-text btn-small" onclick="editProduct('${product.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-text btn-small" onclick="deleteProduct('${product.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="btn btn-text btn-small" onclick="duplicateProduct('${product.id}')">
                        <i class="fas fa-copy"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Display orders table
function displayOrdersTable() {
    const tableBody = document.getElementById('ordersTable');
    const ordersCount = document.getElementById('ordersCount');
    const pageInfo = document.getElementById('ordersPageInfo');
    
    if (!tableBody) return;
    
    // Calculate pagination
    const startIndex = (currentOrderPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const ordersToShow = orders.slice(startIndex, endIndex);
    const totalPages = Math.ceil(orders.length / itemsPerPage);
    
    // Update counts
    if (ordersCount) {
        ordersCount.textContent = `${orders.length} orders`;
    }
    
    if (pageInfo) {
        pageInfo.textContent = `Page ${currentOrderPage} of ${totalPages}`;
    }
    
    // Clear table
    tableBody.innerHTML = '';
    
    // Add orders
    ordersToShow.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>
                <input type="checkbox" class="order-checkbox" value="${order.id}">
            </td>
            <td>${order.id}</td>
            <td>
                <div>
                    <div style="font-weight: 600;">${order.customer?.firstName || 'Guest'} ${order.customer?.lastName || ''}</div>
                    <div style="font-size: 12px; color: var(--gray-color);">${order.customer?.email || ''}</div>
                </div>
            </td>
            <td>${formatDate(order.date)}</td>
            <td>${order.items?.length || 0} items</td>
            <td>$${order.total.toFixed(2)}</td>
            <td>
                <span class="status-badge status-${order.status}">
                    ${order.status}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-text btn-small" onclick="viewOrder('${order.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-text btn-small" onclick="updateOrderStatus('${order.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-text btn-small" onclick="printInvoice('${order.id}')">
                        <i class="fas fa-print"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Get stock badge class
function getStockBadgeClass(stock) {
    if (stock > 20) return 'success';
    if (stock > 10) return 'warning';
    if (stock > 0) return 'danger';
    return 'inactive';
}

// Format date
function formatDate(dateString, format = 'medium') {
    const date = new Date(dateString);
    
    if (format === 'short') {
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric' 
        });
    }
    
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

// Show admin section
function showAdminSection(section) {
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(sec => {
        sec.classList.add('hidden');
    });
    
    // Remove active class from all sidebar links
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
    });
    
    // Show selected section
    const sectionElement = document.getElementById(section + 'Section');
    if (sectionElement) {
        sectionElement.classList.remove('hidden');
    }
    
    // Set active sidebar link
    const activeLink = document.querySelector(`.sidebar-menu a[onclick*="${section}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    currentAdminSection = section;
    
    // Load section data if needed
    if (section === 'products') {
        displayProductsTable();
    } else if (section === 'orders') {
        displayOrdersTable();
    }
}

// Open product modal
function openProductModal(productId = null) {
    const modal = document.getElementById('productModal');
    const modalTitle = document.getElementById('modalTitle');
    const form = document.getElementById('productForm');
    
    if (productId) {
        // Edit mode
        modalTitle.textContent = 'Edit Product';
        const product = products.find(p => p.id == productId);
        if (product) {
            populateProductForm(product);
        }
    } else {
        // Add mode
        modalTitle.textContent = 'Add New Product';
        form.reset();
        clearImagePreview();
    }
    
    modal.classList.add('active');
}

// Close product modal
function closeProductModal() {
    const modal = document.getElementById('productModal');
    modal.classList.remove('active');
    document.getElementById('productForm').reset();
    clearImagePreview();
}

// Populate product form
function populateProductForm(product) {
    document.getElementById('productName').value = product.name;
    document.getElementById('productSKU').value = product.sku || '';
    document.getElementById('productPrice').value = product.price;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productStock').value = product.stock;
    document.getElementById('productBrand').value = product.brand || '';
    document.getElementById('productDescription').value = product.description;
    
    // Populate images
    const imagePreview = document.getElementById('imagePreview');
    imagePreview.innerHTML = '';
    
    const images = product.images || [product.image];
    images.forEach(img => {
        addImageToPreview(img);
    });
}

// Save product
function saveProduct(event) {
    event.preventDefault();
    
    const form = event.target;
    const productId = form.dataset.productId || generateProductId();
    
    const productData = {
        id: productId,
        name: document.getElementById('productName').value,
        sku: document.getElementById('productSKU').value,
        price: parseFloat(document.getElementById('productPrice').value),
        category: document.getElementById('productCategory').value,
        stock: parseInt(document.getElementById('productStock').value),
        brand: document.getElementById('productBrand').value,
        description: document.getElementById('productDescription').value,
        rating: 4.5, // Default rating
        reviews: 0, // Default reviews count
        image: getFirstImageFromPreview() || 'https://images.unsplash.com/photo-1534367507877-0edd93bd013b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
        images: getAllImagesFromPreview()
    };
    
    // Check if editing or adding
    const existingIndex = products.findIndex(p => p.id == productId);
    
    if (existingIndex >= 0) {
        // Update existing product
        products[existingIndex] = { ...products[existingIndex], ...productData };
        showAdminToast('Product updated successfully', 'success');
    } else {
        // Add new product
        products.unshift(productData); // Add to beginning
        showAdminToast('Product added successfully', 'success');
    }
    
    // Save to localStorage
    localStorage.setItem('wafefit_products', JSON.stringify(products));
    
    // Update display
    displayProductsTable();
    updateLowStockTable();
    
    // Close modal
    closeProductModal();
}

// Generate product ID
function generateProductId() {
    const maxId = products.reduce((max, product) => Math.max(max, product.id), 0);
    return maxId + 1;
}

// Get first image from preview
function getFirstImageFromPreview() {
    const images = getAllImagesFromPreview();
    return images.length > 0 ? images[0] : null;
}

// Get all images from preview
function getAllImagesFromPreview() {
    const preview = document.getElementById('imagePreview');
    if (!preview) return [];
    
    const imgElements = preview.querySelectorAll('img');
    return Array.from(imgElements).map(img => img.src);
}

// Trigger image upload
function triggerImageUpload() {
    document.getElementById('imageUpload').click();
}

// Handle image upload
function handleImageUpload(event) {
    const files = event.target.files;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validate file type
        if (!file.type.match('image.*')) {
            showAdminToast('Please upload only images', 'error');
            continue;
        }
        
        // Validate file size (5MB)
        if (file.size > 5 * 1024 * 1024) {
            showAdminToast('Image size should be less than 5MB', 'error');
            continue;
        }
        
        // Read and preview image
        const reader = new FileReader();
        reader.onload = function(e) {
            addImageToPreview(e.target.result);
        };
        reader.readAsDataURL(file);
    }
    
    // Reset input
    event.target.value = '';
}

// Add image to preview
function addImageToPreview(imageSrc) {
    const preview = document.getElementById('imagePreview');
    if (!preview) return;
    
    const imageDiv = document.createElement('div');
    imageDiv.className = 'preview-image';
    imageDiv.innerHTML = `
        <img src="${imageSrc}" alt="Product image">
        <button type="button" class="remove-image" onclick="removeImage(this)">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    preview.appendChild(imageDiv);
}

// Remove image from preview
function removeImage(button) {
    const imageDiv = button.closest('.preview-image');
    if (imageDiv) {
        imageDiv.remove();
    }
}

// Clear image preview
function clearImagePreview() {
    const preview = document.getElementById('imagePreview');
    if (preview) {
        preview.innerHTML = '';
    }
}

// Edit product
function editProduct(productId) {
    openProductModal(productId);
}

// Delete product
function deleteProduct(productId) {
    if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
        products = products.filter(p => p.id != productId);
        localStorage.setItem('wafefit_products', JSON.stringify(products));
        displayProductsTable();
        showAdminToast('Product deleted successfully', 'success');
    }
}

// Duplicate product
function duplicateProduct(productId) {
    const product = products.find(p => p.id == productId);
    if (product) {
        const duplicatedProduct = {
            ...product,
            id: generateProductId(),
            name: `${product.name} (Copy)`,
            sku: `${product.sku}-COPY`
        };
        
        products.unshift(duplicatedProduct);
        localStorage.setItem('wafefit_products', JSON.stringify(products));
        displayProductsTable();
        showAdminToast('Product duplicated successfully', 'success');
    }
}

// Update product stock
function updateProductStock(productId) {
    const product = products.find(p => p.id == productId);
    if (product) {
        const newStock = prompt(`Enter new stock quantity for "${product.name}":`, product.stock);
        
        if (newStock !== null && !isNaN(newStock)) {
            product.stock = parseInt(newStock);
            localStorage.setItem('wafefit_products', JSON.stringify(products));
            displayProductsTable();
            updateLowStockTable();
            showAdminToast('Stock updated successfully', 'success');
        }
    }
}

// View order details
function viewOrder(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        // Create modal to show order details
        const modal = document.createElement('div');
        modal.className = 'admin-modal active';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h3>Order Details: ${order.id}</h3>
                    <button class="close-modal" onclick="this.closest('.admin-modal').remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="order-details">
                        <div class="detail-section">
                            <h4>Customer Information</h4>
                            <p><strong>Name:</strong> ${order.customer?.firstName} ${order.customer?.lastName}</p>
                            <p><strong>Email:</strong> ${order.customer?.email}</p>
                            <p><strong>Phone:</strong> ${order.customer?.phone}</p>
                            <p><strong>Address:</strong> ${order.customer?.address}, ${order.customer?.city}, ${order.customer?.state} ${order.customer?.zip}</p>
                        </div>
                        
                        <div class="detail-section">
                            <h4>Order Information</h4>
                            <p><strong>Order Date:</strong> ${formatDate(order.date)}</p>
                            <p><strong>Status:</strong> <span class="status-badge status-${order.status}">${order.status}</span></p>
                            <p><strong>Shipping Method:</strong> ${order.shippingMethod === 'express' ? 'Express Shipping' : 'Standard Shipping'}</p>
                            <p><strong>Payment Method:</strong> ${order.paymentMethod}</p>
                        </div>
                        
                        <div class="detail-section">
                            <h4>Order Items</h4>
                            <table class="admin-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Price</th>
                                        <th>Quantity</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${order.items?.map(item => `
                                        <tr>
                                            <td>${item.name}</td>
                                            <td>$${item.price.toFixed(2)}</td>
                                            <td>${item.quantity}</td>
                                            <td>$${(item.price * item.quantity).toFixed(2)}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                        
                        <div class="detail-section">
                            <h4>Order Summary</h4>
                            <div class="summary-row">
                                <span>Subtotal:</span>
                                <span>$${order.subtotal?.toFixed(2) || '0.00'}</span>
                            </div>
                            <div class="summary-row">
                                <span>Shipping:</span>
                                <span>$${order.shipping?.toFixed(2) || '0.00'}</span>
                            </div>
                            ${order.discount ? `
                                <div class="summary-row">
                                    <span>Discount:</span>
                                    <span>$${order.discount.toFixed(2)}</span>
                                </div>
                            ` : ''}
                            <div class="summary-row">
                                <span>Tax:</span>
                                <span>$${order.tax?.toFixed(2) || '0.00'}</span>
                            </div>
                            <div class="summary-total">
                                <span>Total:</span>
                                <span>$${order.total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="printInvoice('${order.id}')">
                        <i class="fas fa-print"></i> Print Invoice
                    </button>
                    <button class="btn btn-secondary" onclick="updateOrderStatus('${order.id}')">
                        <i class="fas fa-edit"></i> Update Status
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }
}

// Update order status
function updateOrderStatus(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        const currentStatus = order.status;
        
        let statusOptions = '';
        statuses.forEach(status => {
            const selected = status === currentStatus ? 'selected' : '';
            statusOptions += `<option value="${status}" ${selected}>${status.charAt(0).toUpperCase() + status.slice(1)}</option>`;
        });
        
        const newStatus = prompt(`Update status for order ${orderId}:\n\nSelect new status:`, currentStatus);
        
        if (newStatus && statuses.includes(newStatus.toLowerCase())) {
            order.status = newStatus.toLowerCase();
            localStorage.setItem('wafefit_admin_orders', JSON.stringify(orders));
            displayOrdersTable();
            updateRecentOrdersTable();
            showAdminToast('Order status updated successfully', 'success');
        }
    }
}

// Print invoice
function printInvoice(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (order) {
        // Create printable invoice
        const invoiceWindow = window.open('', '_blank');
        invoiceWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Invoice - ${order.id}</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 40px; }
                    .invoice-header { text-align: center; margin-bottom: 40px; }
                    .invoice-details { margin-bottom: 30px; }
                    .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                    .invoice-table th, .invoice-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                    .invoice-table th { background-color: #f5f5f5; }
                    .invoice-total { text-align: right; margin-top: 30px; }
                    .invoice-footer { margin-top: 50px; text-align: center; color: #666; }
                </style>
            </head>
            <body>
                <div class="invoice-header">
                    <h1>WAFEFIT</h1>
                    <p>Premium Fitness Store</p>
                    <h2>INVOICE</h2>
                    <p>Order #${order.id}</p>
                </div>
                
                <div class="invoice-details">
                    <p><strong>Invoice Date:</strong> ${formatDate(order.date)}</p>
                    <p><strong>Status:</strong> ${order.status}</p>
                </div>
                
                <table class="invoice-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${order.items?.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>$${item.price.toFixed(2)}</td>
                                <td>${item.quantity}</td>
                                <td>$${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                
                <div class="invoice-total">
                    <p><strong>Subtotal:</strong> $${order.subtotal?.toFixed(2) || '0.00'}</p>
                    <p><strong>Shipping:</strong> $${order.shipping?.toFixed(2) || '0.00'}</p>
                    ${order.discount ? `<p><strong>Discount:</strong> $${order.discount.toFixed(2)}</p>` : ''}
                    <p><strong>Tax:</strong> $${order.tax?.toFixed(2) || '0.00'}</p>
                    <h3>Total: $${order.total.toFixed(2)}</h3>
                </div>
                
                <div class="invoice-footer">
                    <p>Thank you for your business!</p>
                    <p>Wafefit - Your premier fitness destination</p>
                    <p>support@wafefit.com | (123) 456-7890</p>
                </div>
            </body>
            </html>
        `);
        invoiceWindow.document.close();
        invoiceWindow.print();
    }
}

// Toggle store status
function toggleStoreStatus() {
    const storeStatus = localStorage.getItem('wafefit_store_status') || 'online';
    const newStatus = storeStatus === 'online' ? 'offline' : 'online';
    
    localStorage.setItem('wafefit_store_status', newStatus);
    
    const statusIndicator = document.querySelector('.status-indicator');
    const statusText = document.querySelector('.store-status span');
    
    if (statusIndicator && statusText) {
        statusIndicator.className = `status-indicator ${newStatus}`;
        statusText.textContent = `Store ${newStatus === 'online' ? 'Online' : 'Offline'}`;
    }
    
    showAdminToast(`Store is now ${newStatus}`, 'success');
}

// Refresh dashboard
function refreshDashboard() {
    showLoading(true);
    loadDashboardData();
}

// Show loading
function showLoading(show) {
    const loadingOverlay = document.getElementById('adminLoading');
    if (loadingOverlay) {
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
}

// Show admin toast
function showAdminToast(message, type = 'info') {
    // Remove existing toasts
    document.querySelectorAll('.admin-toast').forEach(toast => toast.remove());
    
    const toast = document.createElement('div');
    toast.className = `admin-toast ${type}`;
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

// Add CSS for admin toast
const adminToastStyles = document.createElement('style');
adminToastStyles.textContent = `
    .admin-toast {
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: var(--dark-color);
        color: white;
        padding: 15px 25px;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-lg);
        z-index: 3000;
        animation: slideUp 0.3s ease;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    
    .admin-toast.success {
        background-color: var(--success-color);
    }
    
    .admin-toast.error {
        background-color: var(--danger-color);
    }
    
    .admin-toast.warning {
        background-color: var(--warning-color);
    }
    
    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(100%);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideDown {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(100%);
        }
    }
`;
document.head.appendChild(adminToastStyles);

// Export functions for use in HTML
window.adminLogin = adminLogin;
window.adminLogout = adminLogout;
window.showAdminSection = showAdminSection;
window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.duplicateProduct = duplicateProduct;
window.updateProductStock = updateProductStock;
window.viewOrder = viewOrder;
window.updateOrderStatus = updateOrderStatus;
window.printInvoice = printInvoice;
window.toggleStoreStatus = toggleStoreStatus;
window.refreshDashboard = refreshDashboard;
