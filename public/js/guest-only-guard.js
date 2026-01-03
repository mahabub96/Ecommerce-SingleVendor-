/**
 * Guest-Only Guard
 * Redirects logged-in users away from login/register pages
 * These pages should only be accessible to non-logged-in users
 */
(function() {
  'use strict';
  
  const currentPath = window.location.pathname;
  
  // Pages that should only be accessible to guests (not logged in)
  const guestOnlyPages = [
    '/login.html',
    '/register.html'
  ];
  
  // Check if current page is guest-only
  const isGuestOnly = guestOnlyPages.some(page => currentPath.includes(page));
  
  if (!isGuestOnly) {
    return; // Not a guest-only page, exit
  }
  
  // Check if user is already logged in
  fetch('/api/cart/view.php', {
    credentials: 'include',
    method: 'GET'
  })
  .then(response => {
    if (response.ok) {
      // User is logged in - redirect to home
      console.log('User already logged in, redirecting from:', currentPath);
      window.location.href = '/index.html';
      return;
    }
    
    // User not logged in (401) - page can load normally
    if (response.status === 401) {
      console.log('Guest access allowed for:', currentPath);
    }
  })
  .catch(error => {
    console.error('Auth check error:', error);
    // On error, allow page to load (fail open for login/register)
  });
})();
