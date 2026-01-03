// Load all products
fetch('/api/products/index.php', {
  credentials: 'include'
})
.then(res => {
  if (res.status === 401 || res.status === 403) {
    // Not logged in or not admin
    window.location.href = '/login.html';
    return;
  }
  return res.json();
})
.then(products => {
  const table = document.getElementById('productTable');
  table.innerHTML = '';

  if (!products || products.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="5" class="text-center">No products found</td>
      </tr>
    `;
    return;
  }

  products.forEach(p => {
    const stockStatus = p.stock_status || 'in_stock';
    const stockBadge = stockStatus === 'in_stock' 
      ? '<span class="badge bg-success">In Stock</span>' 
      : '<span class="badge bg-danger">Out of Stock</span>';
    const isInStock = stockStatus === 'in_stock';
    
    table.innerHTML += `
      <tr>
        <td>${p.id}</td>
        <td>${p.name}</td>
        <td>$${parseFloat(p.price).toFixed(2)}</td>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="form-check form-switch mb-0">
              <input class="form-check-input" type="checkbox" role="switch" id="stockSwitch-${p.id}" ${isInStock ? 'checked' : ''}
                onchange="toggleStock(${p.id}, this.checked ? 'in_stock' : 'out_of_stock')">
            </div>
            ${stockBadge}
          </div>
        </td>
        <td class="text-end">
          <a href="product-edit.html?id=${p.id}" class="btn btn-warning btn-sm me-1">
            Edit
          </a>
          <button class="btn btn-danger btn-sm" onclick="deleteProduct(${p.id})">
            Delete
          </button>
        </td>
      </tr>
    `;
  });
})
.catch(err => {
  console.error(err);
  alert('Failed to load products');
});


// Delete product
function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) {
    return;
  }

  fetch('/api/products/delete.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include',
    body: JSON.stringify({ id })
  })
  .then(res => {
    if (res.status === 401 || res.status === 403) {
      window.location.href = '/login.html';
      return;
    }
    if (!res.ok) {
      throw new Error('HTTP ' + res.status);
    }
    return res.json();
  })
  .then(data => {
    if (!data) {
      throw new Error('No response from server');
    }
    if (data.success) {
      alert(data.message || 'Product deleted successfully');
      setTimeout(() => {
        location.reload();
      }, 500);
    } else {
      alert('Error: ' + (data.message || data.error || 'Failed to delete product'));
    }
  })
  .catch(err => {
    console.error('Delete error:', err);
    alert('Error deleting product: ' + err.message);
  });
}

// Toggle stock status
function toggleStock(id, newStatus) {
  const switchEl = document.getElementById(`stockSwitch-${id}`);
  if (switchEl) {
    switchEl.disabled = true;
  }

  fetch('/api/products/update-stock.php', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    credentials: 'include',
    body: JSON.stringify({ 
      id: id, 
      stock_status: newStatus 
    })
  })
  .then(res => {
    if (res.status === 401 || res.status === 403) {
      window.location.href = '/login.html';
      return;
    }
    if (!res.ok) {
      throw new Error('HTTP ' + res.status);
    }
    return res.json();
  })
  .then(data => {
    if (!data) {
      throw new Error('No response from server');
    }
    if (data.success) {
      alert('Stock status updated successfully');
      setTimeout(() => {
        location.reload();
      }, 300);
    } else {
      alert('Error: ' + (data.message || 'Failed to update stock status'));
    }
  })
  .catch(err => {
    console.error('Stock update error:', err);
    alert('Error updating stock status: ' + err.message);
    if (switchEl) {
      // Revert UI switch on failure
      switchEl.checked = !switchEl.checked;
      switchEl.disabled = false;
    }
  });
}
