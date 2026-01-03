// Update cart count badge
function updateCartCount() {
  fetch('/api/cart/view.php', { credentials: 'include' })
    .then(res => res.json())
    .then(data => {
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
      
      // Also update any elements with cart-count class
      document.querySelectorAll('.cart-count')
        .forEach(el => el.innerText = count);
    })
    .catch(err => console.error('Error updating cart count:', err));
}

// Update on page load if cartCount element exists
if (document.getElementById('cartCount')) {
  updateCartCount();
}
