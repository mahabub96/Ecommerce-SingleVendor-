// Check if user is logged in
function checkAuth() {
  return fetch('/api/cart/view.php', { credentials: 'include' })
    .then(res => res.status !== 401)
    .catch(() => false);
}

// Current page for pagination
let currentPage = 1;
const perPage = 12;

// Load products from API with pagination
function loadProducts(page = 1) {
  const list = document.getElementById('productList');
  list.innerHTML = '<div class="col-12 text-center"><div class="spinner-border text-primary"></div></div>';
  
  fetch(`/api/products/index.php?page=${page}&per_page=${perPage}`, { 
    credentials: 'include' 
  })
  .then(res => res.json())
  .then(data => {
    list.innerHTML = '';

    if (!data.products || data.products.length === 0) {
      list.innerHTML = `
        <div class="col-12">
          <div class="alert alert-info text-center">
            No products available at the moment.
          </div>
        </div>
      `;
      return;
    }

    data.products.forEach(p => {
      const isPhysical = p.type === 'physical';
      const cardClass = isPhysical ? 'product-card-physical' : 'product-card-digital';
      const badgeClass = isPhysical ? 'badge-physical' : 'badge-digital';
      const iconClass = isPhysical ? 'bi-box-seam' : 'bi-cloud-download';
      const typeLabel = isPhysical ? 'Physical' : 'Digital';
      const stockStatus = p.stock_status || 'in_stock';
      const isOutOfStock = stockStatus === 'out_of_stock';
      
      const productCard = `
        <div class="col-12 col-sm-6 col-md-4 col-lg-3">
          <div class="card product-card ${cardClass} shadow-sm ${isOutOfStock ? 'opacity-75' : ''}">
            <div class="product-img ${isPhysical ? 'bg-physical' : 'bg-digital'}">
              <i class="bi ${iconClass}"></i>
            </div>
            <div class="card-body">
              <span class="badge ${badgeClass} mb-2">${typeLabel}</span>
              ${isOutOfStock ? '<span class="badge bg-danger ms-2">Out of Stock</span>' : ''}
              <h5 class="card-title">${p.name}</h5>
              <p class="card-text text-success fw-bold fs-5">$${parseFloat(p.price).toFixed(2)}</p>
              <div class="d-grid gap-2">
                <button class="btn btn-primary btn-sm" onclick="handleAddToCart(${p.id})" ${isOutOfStock ? 'disabled' : ''}>
                  <i class="bi bi-cart-plus"></i> Add to Cart
                </button>
                <button class="btn btn-success btn-sm" onclick="handleBuyNow(${p.id})" ${isOutOfStock ? 'disabled' : ''}>
                  <i class="bi bi-lightning-fill"></i> Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      list.innerHTML += productCard;
    });
    
    // Add pagination controls
    if (data.pagination) {
      const paginationHTML = `
        <div class="col-12 mt-4">
          <nav>
            <ul class="pagination justify-content-center">
              <li class="page-item ${!data.pagination.has_prev ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="loadProducts(${page - 1}); return false;">Previous</a>
              </li>
              ${Array.from({length: data.pagination.total_pages}, (_, i) => i + 1).map(p => `
                <li class="page-item ${p === page ? 'active' : ''}">
                  <a class="page-link" href="#" onclick="loadProducts(${p}); return false;">${p}</a>
                </li>
              `).join('')}
              <li class="page-item ${!data.pagination.has_next ? 'disabled' : ''}">
                <a class="page-link" href="#" onclick="loadProducts(${page + 1}); return false;">Next</a>
              </li>
            </ul>
          </nav>
        </div>
      `;
      list.innerHTML += paginationHTML;
    }
    
    currentPage = page;
  })
  .catch(err => {
    console.error('Error loading products:', err);
    list.innerHTML = `
      <div class="col-12">
        <div class="alert alert-danger text-center">
          Failed to load products. Please try again later.
        </div>
      </div>
    `;
  });
}

// Load first page on init
loadProducts(1);

async function handleAddToCart(productId) {
  const isLoggedIn = await checkAuth();
  
  if (!isLoggedIn) {
    if (confirm('You need to login to add items to cart. Login now?')) {
      window.location.href = '/login.html';
    }
    return;
  }
  
  addToCart(productId);
}

async function handleBuyNow(productId) {
  const isLoggedIn = await checkAuth();
  
  if (!isLoggedIn) {
    if (confirm('You need to login to purchase. Login now?')) {
      window.location.href = '/login.html';
    }
    return;
  }
  
  // Add to cart and redirect to checkout
  fetch('/api/cart/add.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ product_id: productId })
  })
  .then(res => res.json())
  .then(data => {
    window.location.href = '/checkout.html';
  })
  .catch(err => {
    console.error('Error:', err);
    alert('Failed to process. Please try again.');
  });
}

function addToCart(id) {
  fetch('/api/cart/add.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ product_id: id })
  })
  .then(res => res.json())
  .then(data => {
    alert('Added to cart successfully!');
    updateCartCount();
  })
  .catch(err => {
    console.error('Error adding to cart:', err);
    alert('Failed to add to cart');
  });
}

function updateCartCount() {
  fetch('/api/cart/view.php', { credentials: 'include' })
    .then(res => {
      if (res.status === 401) return;
      return res.json();
    })
    .then(data => {
      if (!data) return;
      const count = data.items ? data.items.length : 0;
      const badge = document.getElementById('cartCount');
      if (badge) {
        if (count > 0) {
          badge.textContent = count;
          badge.classList.remove('d-none');
        } else {
          badge.classList.add('d-none');
        }
      }
    })
    .catch(err => console.error('Error updating cart count:', err));
}

// Update cart count on page load
updateCartCount();

// Navigate to page only if user is logged in
async function navigateIfLoggedIn(url) {
  const isLoggedIn = await checkAuth();
  
  if (!isLoggedIn) {
    alert('Please login to access this page');
    window.location.href = '/login.html';
    return;
  }
  
  window.location.href = url;
}
