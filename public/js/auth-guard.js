// Check if user is logged in, redirect to login if not
function checkAuth() {
  // Check if session exists by trying to fetch user data
  fetch('/api/cart/view.php', { 
    credentials: 'include',
    method: 'GET'
  })
  .then(res => {
    if (res.status === 401) {
      // Not logged in, redirect to login
      window.location.href = '/login.html';
    }
  })
  .catch(err => {
    console.error('Auth check failed:', err);
    window.location.href = '/login.html';
  });
}

// Call this on protected pages
if (window.location.pathname !== '/login.html' && 
    window.location.pathname !== '/register.html') {
  // Only check auth if not on login/register pages
  const protectedPages = ['/index.html', '/cart.html', '/checkout.html', 
                          '/orders.html', '/order-success.html'];
  
  if (protectedPages.some(page => window.location.pathname.includes(page)) ||
      window.location.pathname.includes('/admin/')) {
    checkAuth();
  }
}
