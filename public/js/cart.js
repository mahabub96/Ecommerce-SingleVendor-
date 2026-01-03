// Global variables
let cartData = null;
let appliedVoucher = null;

// Voucher codes (you can store these in database later)
const VOUCHERS = {
  'SAVE10': { type: 'percent', value: 10, description: '10% off' },
  'SAVE20': { type: 'percent', value: 20, description: '20% off' },
  'FLAT50': { type: 'fixed', value: 50, description: '$50 off' },
  'WELCOME': { type: 'percent', value: 15, description: '15% off for new customers' }
};

// Load cart from API
function loadCart() {
  fetch('/api/cart/view.php', { credentials: 'include' })
    .then(res => {
      if (res.status === 401) {
        window.location.href = '/login.html';
        return;
      }
      return res.json();
    })
    .then(data => {
      if (!data) return;
      cartData = data;
      renderCart();
    })
    .catch(err => {
      console.error('Error loading cart:', err);
      const cartItems = document.getElementById('cartItems');
      cartItems.innerHTML = `
        <div class="alert alert-danger">
          Failed to load cart. Please try again.
        </div>
      `;
    });
}

function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('subtotal');
  const taxEl = document.getElementById('tax');
  const totalEl = document.getElementById('total');
  const discountSection = document.getElementById('discountSection');
  const discountEl = document.getElementById('discount');

  if (!cartData.items || cartData.items.length === 0) {
    cartItems.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-cart-x display-1 text-muted"></i>
        <p class="mt-3">Your cart is empty</p>
        <a href="index.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = '$0.00';
    if (taxEl) taxEl.textContent = '$0.00';
    if (totalEl) totalEl.textContent = '$0.00';
    
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) checkoutBtn.classList.add('disabled');
    return;
  }

  cartItems.innerHTML = '';
  cartData.items.forEach(item => {
    const itemTotal = (item.price * item.quantity).toFixed(2);
    const cartItemHtml = `
      <div class="cart-item">
        <div class="row align-items-center">
          <div class="col-md-5">
            <h6 class="mb-1">${item.name}</h6>
            <small class="text-muted">$${parseFloat(item.price).toFixed(2)} each</small>
          </div>
          <div class="col-md-3 text-center">
            <div class="btn-group" role="group">
              <button class="btn btn-sm btn-outline-secondary" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">
                <i class="bi bi-dash"></i>
              </button>
              <button class="btn btn-sm btn-outline-secondary" disabled style="min-width: 50px;">
                ${item.quantity}
              </button>
              <button class="btn btn-sm btn-outline-secondary" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">
                <i class="bi bi-plus"></i>
              </button>
            </div>
          </div>
          <div class="col-md-2 text-center">
            <strong class="text-primary">$${itemTotal}</strong>
          </div>
          <div class="col-md-2 text-end">
            <button class="btn btn-danger btn-sm" onclick="removeItem(${item.id})">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
    cartItems.innerHTML += cartItemHtml;
  });

  // Calculate totals
  let subtotal = parseFloat(cartData.subtotal);
  let discount = 0;
  
  if (appliedVoucher) {
    if (appliedVoucher.type === 'percent') {
      discount = subtotal * (appliedVoucher.value / 100);
    } else {
      discount = appliedVoucher.value;
    }
    discount = Math.min(discount, subtotal); // Don't discount more than subtotal
  }
  
  const afterDiscount = subtotal - discount;
  const tax = afterDiscount * 0.1;
  const total = afterDiscount + tax;

  // Update display
  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
  
  if (discount > 0 && discountSection && discountEl) {
    discountSection.classList.remove('d-none');
    discountEl.textContent = `-$${discount.toFixed(2)}`;
  } else if (discountSection) {
    discountSection.classList.add('d-none');
  }
}

function updateQuantity(productId, newQuantity) {
  if (newQuantity < 1) {
    removeItem(productId);
    return;
  }
  
  // Update via API
  fetch('/api/cart/add.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ 
      product_id: productId,
      quantity: newQuantity,
      replace: true // Flag to replace instead of add
    })
  })
  .then(res => res.json())
  .then(() => {
    loadCart(); // Reload cart
  })
  .catch(err => {
    console.error('Error updating quantity:', err);
    alert('Failed to update quantity');
  });
}

function removeItem(id) {
  if (!confirm('Remove this item from cart?')) {
    return;
  }

  fetch('/api/cart/remove.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ product_id: id })
  })
  .then(res => res.json())
  .then(() => {
    loadCart(); // Reload cart
  })
  .catch(err => {
    console.error('Error removing item:', err);
    alert('Failed to remove item');
  });
}

function applyVoucher() {
  const code = document.getElementById('voucherCode').value.trim().toUpperCase();
  const messageEl = document.getElementById('voucherMessage');
  
  if (!code) {
    messageEl.innerHTML = '<small class="text-danger">Please enter a voucher code</small>';
    return;
  }
  
  if (VOUCHERS[code]) {
    appliedVoucher = VOUCHERS[code];
    messageEl.innerHTML = `<small class="text-success">✓ Voucher applied: ${appliedVoucher.description}</small>`;
    document.getElementById('voucherCode').disabled = true;
    renderCart();
  } else {
    messageEl.innerHTML = '<small class="text-danger">Invalid voucher code</small>';
    appliedVoucher = null;
    renderCart();
  }
}

// Load cart on page load
loadCart();
