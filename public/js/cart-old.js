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
      const cartItems = document.getElementById('cartItems');
      const subtotalEl = document.getElementById('subtotal');
      const taxEl = document.getElementById('tax');
      const totalEl = document.getElementById('total');

      if (!data.items || data.items.length === 0) {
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
      data.items.forEach(item => {
        const itemTotal = (item.price * item.quantity).toFixed(2);
        const cartItemHtml = `
          <div class="cart-item">
            <div class="row align-items-center">
              <div class="col-md-6">
                <h6 class="mb-0">${item.name}</h6>
              </div>
              <div class="col-md-2 text-center">
                <small class="text-muted">Qty:</small> ${item.quantity}
              </div>
              <div class="col-md-2 text-center">
                <strong>$${parseFloat(item.price).toFixed(2)}</strong>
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

      // Update totals
      if (subtotalEl) subtotalEl.textContent = `$${parseFloat(data.subtotal).toFixed(2)}`;
      if (taxEl) taxEl.textContent = `$${parseFloat(data.tax).toFixed(2)}`;
      if (totalEl) totalEl.textContent = `$${parseFloat(data.total).toFixed(2)}`;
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

// Load cart on page load
loadCart();
