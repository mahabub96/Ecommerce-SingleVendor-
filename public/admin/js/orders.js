fetch('/api/orders/index.php', {
  credentials: 'include'
})
.then(res => {
  if (res.status === 401 || res.status === 403) {
    window.location.href = '/login.html';
    return;
  }
  if (!res.ok) {
    throw new Error('Failed to load orders');
  }
  return res.json();
})
.then(orders => {
  if (!orders) return;
  
  const ordersList = document.getElementById('ordersList');
  ordersList.innerHTML = '';

  if (!orders || orders.length === 0) {
    ordersList.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-inbox display-1 text-muted"></i>
        <p class="mt-3 text-muted">No orders found</p>
      </div>
    `;
    return;
  }

  orders.forEach(order => {
    const statusOptions = ['pending', 'paid', 'cancelled'];
    const statusClass = order.status === 'pending' ? 'warning' : 
                        order.status === 'paid' ? 'success' : 'danger';
    
    const paymentStatus = order.payment_status || 'pending';
    const paymentBadge = paymentStatus === 'paid' ? 'success' : 
                         paymentStatus === 'failed' ? 'danger' : 'warning';
    
    let itemsHtml = '';
    if (order.cart && order.cart.items) {
      itemsHtml = order.cart.items.map(item => 
        `<li class="list-group-item small">
          ${item.product.name} × ${item.quantity} - $${parseFloat(item.product.price).toFixed(2)}
        </li>`
      ).join('');
    }

    const orderCard = `
      <div class="card order-card mb-3 shadow-sm">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-md-2">
              <h6 class="mb-0">#${order.id}</h6>
              <small class="text-muted">${new Date(order.created_at).toLocaleDateString()}</small>
              <br><span class="badge bg-${paymentBadge} mt-1">${paymentStatus.toUpperCase()}</span>
            </div>
            <div class="col-md-3">
              <strong>${order.user.name}</strong>
              <p class="mb-0 small text-muted">${order.user.email}</p>
            </div>
            <div class="col-md-2">
              <strong class="text-success">$${parseFloat(order.totalAmount).toFixed(2)}</strong>
            </div>
            <div class="col-md-3">
              <select class="form-select form-select-sm" 
                onchange="updateStatus(${order.id}, this.value)">
                ${statusOptions.map(s => 
                  `<option value="${s}" ${order.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="col-md-2 text-end">
              <button class="btn btn-sm btn-outline-primary" type="button" 
                data-bs-toggle="collapse" data-bs-target="#items${order.id}">
                <i class="bi bi-list"></i> Items
              </button>
            </div>
          </div>
          ${itemsHtml ? `
            <div class="collapse mt-3" id="items${order.id}">
              <ul class="list-group">
                ${itemsHtml}
              </ul>
            </div>
          ` : ''}
        </div>
      </div>
    `;
    ordersList.innerHTML += orderCard;
  });
})
.catch(err => {
  console.error('Orders fetch error:', err);
  const ordersList = document.getElementById('ordersList');
  if (ordersList) {
    ordersList.innerHTML = `
      <div class="alert alert-danger">
        <strong>Failed to load orders:</strong><br>
        ${err.message || 'Unknown error. Check console.'}
      </div>
    `;
  }
});

// Update order status
function updateStatus(orderId, status) {
  fetch('/api/orders/update.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include',
    body: JSON.stringify({
      id: orderId,
      status: status
    })
  })
  .then(res => {
    if (!res.ok) throw new Error();
    return res.json();
  })
  .then(() => {
    alert('Order status updated successfully');
  })
  .catch(() => {
    alert('Failed to update order status');
    location.reload(); // Reload to reset dropdown
  });
}
