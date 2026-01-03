// Admin authentication check - include this in all admin HTML pages
(function() {
  fetch('/api/products/index.php', { credentials: 'include' })
    .then(res => {
      if (res.status === 401) {
        alert('Please login first');
        window.location.href = '/login.html';
        return;
      }
      if (res.status === 403) {
        alert('Admin access only');
        window.location.href = '/index.html';
        return;
      }
    })
    .catch(err => {
      console.error('Auth check failed:', err);
    });
})();
