(function() {
  'use strict';

  const path = window.location.pathname;
  const blockedForAdmins = [
    '/',
    '/index.html',
    '/cart.html',
    '/checkout.html',
    '/orders.html',
    '/order-success.html'
  ];

  const isBlocked = blockedForAdmins.some(page => path === page || path.endsWith(page));
  if (!isBlocked) return;

  fetch('/api/auth/me.php', { credentials: 'include' })
    .then(res => {
      if (!res.ok) return null; // Not logged in or other error; allow page
      return res.json();
    })
    .then(data => {
      if (data && data.success && data.user && data.user.role === 'admin') {
        window.location.replace('/admin/dashboard.html');
      }
    })
    .catch(() => {
      // On error, fail open to avoid blocking customers
    });
})();
