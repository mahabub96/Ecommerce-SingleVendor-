fetch('/api/orders/my.php', { credentials: 'include' })
.then(res => {
  if (res.status === 401) {
    window.location.href = '/login.html';
    return;
  }
  return res.json();
})
.then(orders => {
  const ordersList = document.getElementById('ordersList');
  ordersList.innerHTML = '';

  if (!orders || orders.length === 0) {
    ordersList.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-inbox display-1 text-muted"></i>
        <p class="mt-3 text-muted">No orders found</p>
        <a href="index.html" class="btn btn-primary">Start Shopping</a>
      </div>
    `;
    return;
  }

  orders.forEach(order => {
    const statusClass = order.status === 'pending' ? 'bg-warning' : 
                        order.status === 'paid' ? 'bg-success' : 'bg-danger';
    const isPaid = (order.status || '').toLowerCase() === 'paid'; // Only show downloads when admin marks paid
    
    let itemsHtml = '';
    if (order.items && order.items.length > 0) {
      itemsHtml = order.items.map(item => 
        `<li class="list-group-item">
          ${item.name} x ${item.quantity} - $${parseFloat(item.price).toFixed(2)}
          ${isPaid && (item.type === 'digital') && item.download_link ? `<div class="small mt-1">Download: <a href="${item.download_link}" target="_blank" rel="noopener">${item.download_link}</a></div>` : ''}
        </li>`
      ).join('');
    }

    const orderCard = `
      <div class="card order-card mb-3 shadow-sm">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-md-2">
              <h5 class="mb-0">#${order.id}</h5>
              <small class="text-muted">${new Date(order.created_at).toLocaleDateString()}</small>
            </div>
            <div class="col-md-3">
              <strong class="text-success">$${parseFloat(order.total).toFixed(2)}</strong>
            </div>
            <div class="col-md-2">
              <span class="badge ${statusClass} status-badge">${order.status}</span>
            </div>
            <div class="col-md-5">
              ${itemsHtml ? `
                <button class="btn btn-sm btn-outline-primary" type="button" 
                  data-bs-toggle="collapse" data-bs-target="#items${order.id}">
                  <i class="bi bi-list"></i> View Items
                </button>
              ` : ''}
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
  console.error('Error loading orders:', err);
  document.getElementById('ordersList').innerHTML = `
    <div class="alert alert-danger">Failed to load orders. Please try again.</div>
  `;
});
