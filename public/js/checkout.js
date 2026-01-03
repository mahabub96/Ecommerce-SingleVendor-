let selectedPayment = 'paypal';

// Check authentication on page load
fetch('/api/cart/view.php', { credentials: 'include' })
  .then(res => {
    if (res.status === 401) {
      alert('Please login to checkout');
      window.location.href = '/login.html';
    }
  })
  .catch(err => {
    console.error('Error:', err);
  });

function selectPayment(method) {
  selectedPayment = method;
  document.getElementById('paymentMethod').value = method;
  
  // Update UI
  document.querySelectorAll('.payment-option').forEach(el => {
    el.classList.remove('selected');
  });
  document.getElementById(method + '-option').classList.add('selected');
}

// Select first option by default
document.addEventListener('DOMContentLoaded', function() {
  selectPayment('paypal');
});

function placeOrder() {
  const paymentMethod = document.getElementById('paymentMethod').value;
  
  if (!confirm(`Place order with ${paymentMethod}?`)) {
    return;
  }

  const btn = event.target;
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing...';

  fetch('/api/orders/store.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ payment_method: paymentMethod })
  })
  .then(res => {
    if (!res.ok) {
      throw new Error('Order failed');
    }
    return res.json();
  })
  .then(data => {
    window.location.href = `order-success.html?order_id=${data.order_id}`;
  })
  .catch(err => {
    console.error('Order error:', err);
    alert('Order failed. Please ensure your cart is not empty and try again.');
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-check-circle"></i> Place Order';
  });
}
