function logout() {
  if (!confirm('Are you sure you want to logout?')) {
    return;
  }
  
  fetch('/api/auth/logout.php', {
    method: 'POST',
    credentials: 'include'
  })
  .then(() => {
    window.location.href = '/login.html';
  })
  .catch(err => {
    console.error('Logout error:', err);
    // Redirect anyway
    window.location.href = '/login.html';
  });
}
