/**
 * Customer Authentication Guard
 * Protects pages that require user login (cart, checkout, orders)
 * Redirects to login page if user is not authenticated
 */
(function() {
  'use strict';
  
  const currentPath = window.location.pathname;
  
  // Pages that require customer login
  const protectedPages = [
    '/cart.html',
    '/checkout.html',
    '/orders.html',
    '/order-success.html'
  ];
  
  // Check if current page is protected
  const isProtected = protectedPages.some(page => currentPath.includes(page));
  
  if (!isProtected) {
    return; // Not a protected page, exit
  }
  
  // Show page when body is ready and authorized
  function showPage() {
    if (document.body) {
      document.body.style.visibility = 'visible';
      document.body.style.opacity = '1';
    }
  }
  
  // Check authentication status
  fetch('/api/cart/view.php', {
    credentials: 'include',
    method: 'GET'
  })
  .then(response => {
    if (response.status === 401) {
      // User not logged in
      console.warn('Unauthenticated access to protected page:', currentPath);
      alert('Please login to access this page');
      window.location.replace('/login.html');
      return;
    }
    
    if (!response.ok) {
      // Other errors
      console.error('Auth check failed:', response.status);
      alert('Cannot verify login. Redirecting...');
      window.location.replace('/login.html');
      return;
    }
    
    // User is authenticated, show page
    showPage();
    console.log('Authentication verified');
  })
  .catch(error => {
    console.error('Authentication check error:', error);
    alert('Cannot verify login. Redirecting to login...');
    window.location.replace('/login.html');
  });
})();
