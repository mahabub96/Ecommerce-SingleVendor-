/**
 * Admin Authentication Guard
 * Protects admin pages that require admin role
 * Redirects to home page if user is not admin
 * Redirects to login page if user is not authenticated
 */
(function() {
  'use strict';
  
  // Admin pages that require admin role
  const adminPages = [
    '/admin/dashboard.html',
    '/admin/products.html',
    '/admin/product-add.html',
    '/admin/product-edit.html',
    '/admin/orders.html'
  ];
  
  const currentPath = window.location.pathname;
  const isAdminPage = adminPages.some(page => currentPath.includes(page));
  
  if (!isAdminPage) {
    return; // Not an admin page, exit
  }
  
  // Show page when body is ready and authorized
  function showPage() {
    if (document.body) {
      document.body.style.visibility = 'visible';
      document.body.style.opacity = '1';
    }
  }
  
  // Check admin authentication
  fetch('/api/orders/index.php', {
    credentials: 'include',
    method: 'GET'
  })
  .then(response => {
    if (response.status === 401) {
      // User not logged in
      console.warn('Unauthenticated access to admin page:', currentPath);
      alert('Please login to access admin panel');
      window.location.replace('/login.html');
      return;
    }
    
    if (response.status === 403) {
      // User logged in but not admin
      console.warn('Non-admin user attempted to access:', currentPath);
      alert('Admin access only. You will be redirected to home page.');
      window.location.replace('/index.html');
      return;
    }
    
    if (!response.ok) {
      // Other errors
      console.error('Admin check failed:', response.status);
      alert('Access denied. Redirecting to login...');
      window.location.replace('/login.html');
      return;
    }
    
    // User is authenticated and admin, show page
    showPage();
    console.log('Admin authentication verified');
  })
  .catch(error => {
    console.error('Admin authentication check error:', error);
    alert('Cannot verify admin access. Redirecting to login...');
    window.location.replace('/login.html');
  });
})();
