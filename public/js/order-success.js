// Get order ID from URL parameters
const params = new URLSearchParams(window.location.search);
const orderId = params.get('order_id');

if (!orderId) {
  // No order ID, redirect to shop
  window.location.href = '/index.html';
} else {
  document.getElementById('orderId').innerText = orderId;
}
