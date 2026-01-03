# E-commerce 2 Project - Complete Playbook for Beginners

## Table of Contents
1. [Project Overview](#project-overview)
2. [OOP Concepts Used](#oop-concepts-used)
3. [Project Structure Explained](#project-structure-explained)
4. [PHP Backend Architecture](#php-backend-architecture)
5. [Database Schema](#database-schema)
6. [Frontend Architecture](#frontend-architecture)
7. [Authentication & Security](#authentication-security)
8. [How Everything Works Together](#how-everything-works-together)
9. [API Endpoints Guide](#api-endpoints-guide)
10. [Step-by-Step User Flows](#step-by-step-user-flows)

---

## 1. Project Overview

This is a **fully functional e-commerce application** built with:
- **Backend:** PHP 8+ with Object-Oriented Programming (OOP)
- **Database:** MySQL with normalized relational design
- **Frontend:** HTML5, Bootstrap 5, Vanilla JavaScript (ES6+)
- **Architecture:** MVC-inspired with Repository pattern

### What This Project Does:
- **Customers** can browse products, add to cart, checkout, and view orders
- **Admins** can manage products, view all orders, update order status, see total earnings
- **Security** guards prevent unauthorized access to pages
- **Stock management** lets admins toggle products in/out of stock
- **Digital products** show download links only when admin marks order as paid

---

## 2. OOP Concepts Used

### 2.1 Classes
**What is a Class?**
A blueprint/template for creating objects. Like a cookie cutter that defines shape, but each cookie is unique.

**Classes in This Project:**

#### Core Entity Classes
- `Product` (abstract) - Base class for all products
- `PhysicalProduct` (extends Product) - Products with weight (e.g., laptop)
- `DigitalProduct` (extends Product) - Products with download links (e.g., ebook)
- `User` (abstract) - Base class for all users
- `Admin` (extends User) - Admin users with elevated permissions
- `Customer` (extends User) - Regular shopping users
- `Order` - Represents a customer order
- `Cart` - Shopping cart that holds products

#### Repository Classes (Data Access Layer)
- `ProductRepository` - All database operations for products
- `UserRepository` - All database operations for users
- `OrderRepository` - All database operations for orders

#### Service Classes (Business Logic)
- `AuthService` - Handles login, registration, password hashing

#### Utility Classes
- `Database` - PDO connection manager
- `PaymentFactory` - Creates payment method instances
- `CreditCard`, `Paypal` - Payment implementations

---

### 2.2 Interfaces
**What is an Interface?**
A contract that forces classes to implement specific methods. Like a job description listing required skills.

**Interfaces in This Project:**

```php
interface Authenticable {
    public function login(string $email, string $password): User;
    public function register(...): User;
}
```
- **Purpose:** Ensures auth systems have login/register
- **Used by:** AuthService

```php
interface PaymentMethod {
    public function pay(float $amount): bool;
}
```
- **Purpose:** All payment methods must have pay()
- **Used by:** CreditCard, Paypal classes

```php
interface Purchasable {
    public function getName(): string;
    public function getPrice(): float;
}
```
- **Purpose:** Cart items must be purchasable
- **Used by:** Product classes

```php
interface UserRole {
    public function getRole(): string;
}
```
- **Purpose:** All users must have a role
- **Used by:** User, Admin, Customer

---

### 2.3 Traits
**What is a Trait?**
Reusable code blocks that can be inserted into multiple classes. Like copy-paste but cleaner.

**Trait in This Project:**

```php
trait HasId {
    protected ?int $id = null;
    public function setId(int $id): void { $this->id = $id; }
    public function getId(): ?int { return $this->id; }
}
```
- **Purpose:** Avoid repeating id property in every class
- **Used by:** Product, User, Order

---

### 2.4 Inheritance
**What is Inheritance?**
Child classes extend parent classes, inheriting properties/methods. Like kids inheriting traits from parents.

**Inheritance Chains in This Project:**

```
User (abstract)
├── Admin (adds getRole() → 'admin')
└── Customer (adds getRole() → 'customer')

Product (abstract)
├── PhysicalProduct (adds weight property/methods)
└── DigitalProduct (adds downloadLink property/methods)
```

**Benefits:**
- Code reuse (User has name/email, Admin/Customer inherit it)
- Polymorphism (can treat Admin/Customer as User)

---

### 2.5 Abstract Classes
**What is an Abstract Class?**
A class that cannot be instantiated directly. Must be extended. Has some common code but forces children to implement specific methods.

**Abstract Classes in This Project:**

```php
abstract class User {
    protected string $name;
    protected string $email;
    // Common code here
    abstract public function getRole(): string; // Children MUST implement
}
```

```php
abstract class Product implements Purchasable {
    protected string $name;
    protected float $price;
    // All products share name/price
}
```

---

### 2.6 Encapsulation
**What is Encapsulation?**
Hiding internal details, exposing only what's needed. Like a car - you use pedals/steering, don't touch engine directly.

**Example:**
```php
class Product {
    protected float $price; // Protected - can't access directly

    public function getPrice(): float { // Public getter
        return $this->price;
    }
}
```

---

### 2.7 Polymorphism
**What is Polymorphism?**
Same interface, different implementations. Like "start engine" works on gas car, electric car differently.

**Example:**
```php
// Both implement PaymentMethod interface
$payment = new Paypal();
$payment->pay(100); // Uses Paypal's pay()

$payment = new CreditCard();
$payment->pay(100); // Uses CreditCard's pay()
```

---

## 3. Project Structure Explained

```
ecommerce2/
│
├── autoload.php              # PSR-4 autoloader (maps App\ namespace to /app folder)
├── database.sql              # Complete MySQL schema
├── README.md                 # Quick project info
├── code.txt                  # Complete source code dump
├── playbook.md               # This file - detailed guide
│
├── app/                      # PHP Classes (Backend Logic)
│   ├── Auth/
│   │   └── AuthService.php        # Handles login/register
│   ├── Cart.php                   # Shopping cart logic
│   ├── Database.php               # PDO connection wrapper
│   ├── Order.php                  # Order entity
│   ├── OrderStatus.php            # Order status constants
│   ├── Interfaces/
│   │   ├── Authenticable.php      # Login/register contract
│   │   ├── PaymentMethod.php      # Payment contract
│   │   ├── Purchasable.php        # Cart item contract
│   │   └── UserRole.php           # Role contract
│   ├── Payments/
│   │   ├── CreditCard.php         # Credit card payment
│   │   ├── Paypal.php             # PayPal payment
│   │   └── PaymentFactory.php     # Creates payment objects
│   ├── Products/
│   │   ├── Product.php            # Abstract product base
│   │   ├── PhysicalProduct.php    # Products with weight
│   │   └── DigitalProduct.php     # Products with download link
│   ├── Repositories/
│   │   ├── OrderRepository.php    # Order CRUD operations
│   │   ├── ProductRepository.php  # Product CRUD + stock
│   │   └── UserRepository.php     # User CRUD operations
│   ├── Traits/
│   │   └── HasId.php              # Reusable ID property
│   └── Users/
│       ├── User.php               # Abstract user base
│       ├── Admin.php              # Admin user
│       └── Customer.php           # Customer user
│
└── public/                   # Frontend (HTML/JS/API)
    ├── index.html                 # Shop homepage
    ├── login.html                 # Login page
    ├── register.html              # Registration page
    ├── cart.html                  # Shopping cart
    ├── checkout.html              # Checkout page
    ├── orders.html                # Customer orders
    ├── order-success.html         # Order confirmation
    │
    ├── admin/                     # Admin Panel
    │   ├── dashboard.html         # Admin dashboard (earnings stats)
    │   ├── products.html          # Product management
    │   ├── product-add.html       # Add new product
    │   ├── product-edit.html      # Edit product
    │   ├── orders.html            # All orders management
    │   └── js/
    │       ├── products.js        # Product CRUD + stock toggle
    │       ├── orders.js          # Order status updates
    │       ├── auth.js            # Admin auth check
    │       └── logout.js          # Logout functionality
    │
    ├── api/                       # REST API Endpoints
    │   ├── auth/
    │   │   ├── login.php          # POST - User login
    │   │   ├── register.php       # POST - User registration
    │   │   ├── logout.php         # POST - User logout
    │   │   └── me.php             # GET - Current user info
    │   ├── cart/
    │   │   ├── add.php            # POST - Add item to cart
    │   │   ├── remove.php         # POST - Remove item from cart
    │   │   └── view.php           # GET - View cart contents
    │   ├── middleware/
    │   │   ├── auth.php           # Requires login
    │   │   └── admin.php          # Requires admin role
    │   ├── orders/
    │   │   ├── index.php          # GET - All orders (admin)
    │   │   ├── my.php             # GET - User's orders
    │   │   ├── store.php          # POST - Create order
    │   │   └── update.php         # POST - Update order status (admin)
    │   └── products/
    │       ├── index.php          # GET - All products
    │       ├── store.php          # POST - Create product (admin)
    │       ├── update.php         # POST - Update product (admin)
    │       ├── update-stock.php   # PUT - Toggle stock status (admin)
    │       └── delete.php         # POST - Delete product (admin)
    │
    └── js/                        # Frontend JavaScript
        ├── admin-guard.js         # Protects admin pages
        ├── admin-redirect.js      # Redirects admins from customer pages
        ├── customer-guard.js      # Protects customer pages
        ├── guest-only-guard.js    # Blocks logged-in users from login/register
        ├── shop.js                # Product listing + pagination
        ├── cart.js                # Cart display + remove items
        ├── checkout.js            # Checkout flow
        ├── orders.js              # Customer order history + downloads
        ├── cart-count.js          # Cart badge counter
        └── logout.js              # Logout button
```

---

## 4. PHP Backend Architecture

### 4.1 Autoloading (autoload.php)

**What It Does:**
Automatically loads PHP classes when needed. No manual `require` statements.

**How It Works:**
```php
spl_autoload_register(function (string $class) {
    $prefix = 'App\\';  // Our namespace
    $baseDir = __DIR__ . '/app/';  // Where classes live
    
    if (strncmp($prefix, $class, strlen($prefix)) !== 0) {
        return; // Not our namespace, ignore
    }
    
    // Convert namespace to file path
    // App\Products\Product → app/Products/Product.php
    $relativeClass = substr($class, strlen($prefix));
    $file = $baseDir . str_replace('\\', '/', $relativeClass) . '.php';
    
    if (file_exists($file)) {
        require $file;
    }
});
```

**Example:**
```php
use App\Products\PhysicalProduct;
// Autoloader sees "App\Products\PhysicalProduct"
// Loads: app/Products/PhysicalProduct.php
```

---

### 4.2 Database Connection (Database.php)

**Purpose:** Centralize PDO connection logic

**Code:**
```php
class Database {
    public function __construct(
        private string $host,
        private string $username,
        private string $password,
        private string $database
    ) {}
    
    public function connect(): PDO {
        $dsn = "mysql:host={$this->host};dbname={$this->database}";
        return new PDO($dsn, $this->username, $this->password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]);
    }
}
```

**Usage:**
```php
$db = new Database('localhost', 'root', '', 'ecommerce1');
$pdo = $db->connect();
```

---

### 4.3 Repository Pattern

**What Is It?**
Separates database logic from business logic. Repositories handle ALL database queries.

**Benefits:**
- Single place for all queries
- Easy to test (can mock repositories)
- Clean separation of concerns

**Example: ProductRepository**

```php
class ProductRepository {
    private PDO $pdo;
    
    // CREATE
    public function save(Product $product): void {
        $stmt = $this->pdo->prepare(
            "INSERT INTO products (name, price, type, stock_status) VALUES (?, ?, ?, ?)"
        );
        $stmt->execute([...]);
        $product->setId($this->pdo->lastInsertId());
    }
    
    // READ (single)
    public function find(int $id): ?Product {
        $stmt = $this->pdo->prepare("SELECT * FROM products WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? $this->hydrate($row) : null;
    }
    
    // READ (all)
    public function findAll(): array {
        $stmt = $this->pdo->query("SELECT * FROM products");
        $products = [];
        while ($row = $stmt->fetch()) {
            $products[] = $this->hydrate($row);
        }
        return $products;
    }
    
    // UPDATE
    public function updateStockStatus(int $id, string $status): void {
        $stmt = $this->pdo->prepare("UPDATE products SET stock_status = ? WHERE id = ?");
        $stmt->execute([$status, $id]);
    }
    
    // DELETE
    public function delete(int $id): void {
        $stmt = $this->pdo->prepare("DELETE FROM products WHERE id = ?");
        $stmt->execute([$id]);
    }
    
    // Convert database row to object
    private function hydrate(array $row): Product {
        if ($row['type'] === 'physical') {
            $product = new PhysicalProduct($row['name'], $row['price'], $row['weight']);
        } else {
            $product = new DigitalProduct($row['name'], $row['price'], $row['download_link']);
        }
        $product->setId($row['id']);
        return $product;
    }
}
```

**Key Method: `hydrate()`**
Converts database row (array) into object (Product).

---

### 4.4 Product Classes (Polymorphism Example)

**Base Class (Abstract):**
```php
abstract class Product implements Purchasable {
    use HasId; // Adds id property + get/setId()
    
    public function __construct(
        protected string $name,
        protected float $price
    ) {}
    
    public function getName(): string { return $this->name; }
    public function getPrice(): float { return $this->price; }
}
```

**Physical Product:**
```php
class PhysicalProduct extends Product {
    public function __construct(
        string $name,
        float $price,
        private float $weight  // Extra property
    ) {
        parent::__construct($name, $price);
    }
    
    public function getWeight(): float { return $this->weight; }
}
```

**Digital Product:**
```php
class DigitalProduct extends Product {
    public function __construct(
        string $name,
        float $price,
        private string $downloadLink  // Extra property
    ) {
        parent::__construct($name, $price);
    }
    
    public function getDownloadLink(): string { return $this->downloadLink; }
}
```

**Why This Design?**
- Both are products (share name/price)
- Each has unique properties (weight vs download_link)
- Can treat both as `Product` when needed

---

### 4.5 User Classes (Inheritance Example)

**Base Class:**
```php
abstract class User implements Authenticable, UserRole {
    use HasId;
    
    public function __construct(
        protected string $name,
        protected string $email,
        protected string $password,
        bool $isPasswordHashed = false
    ) {
        if (!$isPasswordHashed) {
            $this->password = password_hash($password, PASSWORD_BCRYPT);
        }
    }
    
    public function verifyPassword(string $password): bool {
        return password_verify($password, $this->password);
    }
    
    abstract public function getRole(): string; // Children must implement
}
```

**Admin:**
```php
class Admin extends User {
    public function getRole(): string {
        return 'admin';
    }
}
```

**Customer:**
```php
class Customer extends User {
    public function getRole(): string {
        return 'customer';
    }
}
```

---

### 4.6 AuthService (Business Logic Layer)

**Purpose:** Handle registration and login

```php
class AuthService implements Authenticable {
    public function __construct(
        private UserRepository $userRepository
    ) {}
    
    public function register(string $name, string $email, string $password, string $role): User {
        // Check if email exists
        $existing = $this->userRepository->findByEmail($email);
        if ($existing) {
            throw new Exception('Email already registered');
        }
        
        // Create user object
        $user = match($role) {
            'admin' => new Admin($name, $email, $password),
            'customer' => new Customer($name, $email, $password),
            default => throw new Exception('Invalid role')
        };
        
        // Save to database
        $this->userRepository->save($user);
        
        return $user;
    }
    
    public function login(string $email, string $password): User {
        $user = $this->userRepository->findByEmail($email);
        
        if (!$user) {
            throw new Exception('Invalid credentials');
        }
        
        if (!$user->verifyPassword($password)) {
            throw new Exception('Invalid credentials');
        }
        
        return $user;
    }
}
```

---

### 4.7 Cart Class

**Purpose:** Manage shopping cart items

```php
class Cart {
    private array $items = [];
    
    public function addItem(Product $product, int $quantity = 1): void {
        $id = $product->getId();
        
        if (isset($this->items[$id])) {
            $this->items[$id]['quantity'] += $quantity;
        } else {
            $this->items[$id] = [
                'product' => $product,
                'quantity' => $quantity
            ];
        }
    }
    
    public function removeItem(int $productId): void {
        unset($this->items[$productId]);
    }
    
    public function getTotal(): float {
        $total = 0;
        foreach ($this->items as $item) {
            $total += $item['product']->getPrice() * $item['quantity'];
        }
        return $total;
    }
    
    public function getItems(): array {
        return $this->items;
    }
}
```

---

### 4.8 Order Class

**Purpose:** Represent a customer order

```php
class Order {
    use HasId;
    
    private string $status = 'pending';
    
    public function __construct(
        private User $user,
        private Cart $cart
    ) {}
    
    public function getTotalAmount(): float {
        return $this->cart->getTotal();
    }
    
    public function pay(PaymentMethod $payment): bool {
        $amount = $this->getTotalAmount();
        $success = $payment->pay($amount);
        
        if ($success) {
            $this->status = 'paid';
        }
        
        return $success;
    }
    
    public function getStatus(): string { return $this->status; }
    public function setStatus(string $status): void { $this->status = $status; }
    public function getUser(): User { return $this->user; }
    public function getCart(): Cart { return $this->cart; }
}
```

---

## 5. Database Schema

### Tables

#### 1. users
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);
```

**Fields:**
- `id`: Unique user identifier
- `name`: User's full name
- `email`: Login email (unique)
- `password`: Hashed password (bcrypt)
- `role`: 'admin' or 'customer'

---

#### 2. products
```sql
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    type ENUM('physical', 'digital') NOT NULL,
    stock_status ENUM('in_stock', 'out_of_stock') NOT NULL DEFAULT 'in_stock',
    weight DECIMAL(8,2) NULL,
    download_link VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_type (type),
    INDEX idx_stock_status (stock_status)
);
```

**Fields:**
- `type`: 'physical' or 'digital'
- `stock_status`: 'in_stock' or 'out_of_stock'
- `weight`: Only for physical products
- `download_link`: Only for digital products

---

#### 3. orders
```sql
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    payment_status ENUM('pending', 'paid', 'failed') NOT NULL DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_payment_status (payment_status)
);
```

**Fields:**
- `status`: Order status (pending/paid/cancelled) - set by admin
- `payment_status`: Payment status (pending/paid/failed) - set on checkout

---

#### 4. order_items
```sql
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);
```

**Purpose:** Stores which products are in each order

---

## 6. Frontend Architecture

### 6.1 Security Guards (JavaScript)

**Purpose:** Protect pages based on authentication/role

#### admin-guard.js
```javascript
// Protects admin pages - requires admin role
fetch('/api/orders/index.php', { credentials: 'include' })
  .then(response => {
    if (response.status === 401) {
      // Not logged in
      alert('Please login to access admin panel');
      window.location.replace('/login.html');
    } else if (response.status === 403) {
      // Logged in but not admin
      alert('Admin access only');
      window.location.replace('/index.html');
    } else {
      // Success - show page
      document.body.style.visibility = 'visible';
    }
  });
```

**Used on:** dashboard.html, products.html, orders.html

---

#### customer-guard.js
```javascript
// Protects customer pages - requires login
fetch('/api/cart/view.php', { credentials: 'include' })
  .then(response => {
    if (response.status === 401) {
      alert('Please login to access this page');
      window.location.replace('/login.html');
    } else {
      document.body.style.visibility = 'visible';
    }
  });
```

**Used on:** cart.html, checkout.html, orders.html

---

#### guest-only-guard.js
```javascript
// Blocks logged-in users from login/register pages
fetch('/api/cart/view.php', { credentials: 'include' })
  .then(response => {
    if (response.ok) {
      // Already logged in - redirect home
      window.location.href = '/index.html';
    }
  });
```

**Used on:** login.html, register.html

---

#### admin-redirect.js
```javascript
// Redirects admins away from customer pages
fetch('/api/auth/me.php', { credentials: 'include' })
  .then(res => res.json())
  .then(data => {
    if (data.user && data.user.role === 'admin') {
      window.location.replace('/admin/dashboard.html');
    }
  });
```

**Used on:** index.html, cart.html, checkout.html, orders.html

---

### 6.2 Shop Page (shop.js)

**Features:**
- Pagination (12 products per page)
- Add to cart
- Out-of-stock products disabled

**Key Code:**
```javascript
const perPage = 12;
let currentPage = 1;

function loadProducts(page) {
  fetch(`/api/products/index.php?page=${page}&per_page=${perPage}`)
    .then(res => res.json())
    .then(data => {
      const { products, pagination } = data;
      
      // Display products
      products.forEach(p => {
        const isOutOfStock = p.stock_status === 'out_of_stock';
        const addButton = isOutOfStock 
          ? `<button disabled class="btn btn-secondary">Out of Stock</button>`
          : `<button onclick="addToCart(${p.id})" class="btn btn-primary">Add to Cart</button>`;
        
        // Create product card...
      });
      
      // Display pagination
      renderPagination(pagination);
    });
}

function addToCart(productId) {
  fetch('/api/cart/add.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ product_id: productId, quantity: 1 })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert('Added to cart!');
      updateCartCount(); // Update badge
    }
  });
}
```

---

### 6.3 Cart Page (cart.js)

**Features:**
- Display cart items
- Remove items
- Show total

**Key Code:**
```javascript
fetch('/api/cart/view.php', { credentials: 'include' })
  .then(res => res.json())
  .then(cart => {
    if (!cart || cart.length === 0) {
      display('Cart is empty');
      return;
    }
    
    cart.forEach(item => {
      // Display each item with remove button
      const html = `
        <div>
          ${item.name} x ${item.quantity} - $${item.price}
          <button onclick="removeFromCart(${item.id})">Remove</button>
        </div>
      `;
    });
    
    // Calculate total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  });

function removeFromCart(productId) {
  fetch('/api/cart/remove.php', {
    method: 'POST',
    body: JSON.stringify({ product_id: productId }),
    credentials: 'include'
  })
  .then(() => location.reload());
}
```

---

### 6.4 Admin Products (admin/js/products.js)

**Features:**
- List all products
- Stock toggle switch
- Edit/Delete buttons

**Stock Toggle:**
```javascript
function toggleStock(id, newStatus) {
  const switchEl = document.getElementById(`stockSwitch-${id}`);
  switchEl.disabled = true; // Disable during update
  
  fetch('/api/products/update-stock.php', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ id, stock_status: newStatus })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      alert('Stock status updated');
      setTimeout(() => location.reload(), 300); // Reload to show change
    } else {
      switchEl.checked = !switchEl.checked; // Revert on error
      switchEl.disabled = false;
    }
  });
}
```

**HTML:**
```html
<div class="form-check form-switch">
  <input type="checkbox" class="form-check-input" id="stockSwitch-${p.id}" 
         ${isInStock ? 'checked' : ''} 
         onchange="toggleStock(${p.id}, this.checked ? 'in_stock' : 'out_of_stock')">
</div>
```

---

### 6.5 Admin Dashboard (admin/dashboard.html)

**Features:**
- Total earnings calculation
- Navigation to products/orders

**Earnings Logic:**
```javascript
fetch('/api/orders/index.php', { credentials: 'include' })
  .then(res => res.json())
  .then(orders => {
    const total = orders.reduce((sum, order) => {
      const status = order.status.toLowerCase();
      const amount = parseFloat(order.totalAmount);
      
      if (status === 'paid') return sum + amount;       // Add paid
      if (status === 'cancelled') return sum - amount;  // Subtract cancelled
      return sum;                                       // Ignore pending
    }, 0);
    
    document.getElementById('totalSalesValue').textContent = `$${total.toFixed(2)}`;
  });
```

---

## 7. Authentication & Security

### 7.1 Password Hashing

**During Registration:**
```php
// User.php constructor
if (!$isPasswordHashed) {
    $this->password = password_hash($password, PASSWORD_BCRYPT);
}
```

**During Login:**
```php
public function verifyPassword(string $password): bool {
    return password_verify($password, $this->password);
}
```

**Why?**
- Never store plain text passwords
- `password_hash()` creates one-way hash
- `password_verify()` checks without exposing password

---

### 7.2 Session Management

**Login (api/auth/login.php):**
```php
session_start();

$user = $authService->login($email, $password);

$_SESSION['user_id'] = $user->getId();
$_SESSION['user_role'] = $user->getRole();
$_SESSION['user_name'] = $user->getName();

echo json_encode(['success' => true]);
```

**Middleware (api/middleware/auth.php):**
```php
session_start();

if (!isset($_SESSION['user_id'])) {
    http_response_code(401); // Unauthorized
    echo json_encode(['error' => 'Not logged in']);
    exit;
}
```

**Admin Middleware (api/middleware/admin.php):**
```php
require 'auth.php'; // First check if logged in

if ($_SESSION['user_role'] !== 'admin') {
    http_response_code(403); // Forbidden
    echo json_encode(['error' => 'Admin access required']);
    exit;
}
```

---

### 7.3 CORS Headers

**All API endpoints:**
```php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT');
header('Access-Control-Allow-Headers: Content-Type');
```

---

## 8. How Everything Works Together

### 8.1 Customer Flow: Browse → Cart → Checkout

#### Step 1: User Visits Shop (index.html)
1. Page loads `shop.js`
2. `shop.js` calls `GET /api/products/index.php?page=1&per_page=12`
3. API returns products array + pagination metadata
4. JavaScript renders product cards
5. Out-of-stock products show disabled button

#### Step 2: User Adds to Cart
1. User clicks "Add to Cart" on product
2. `addToCart(productId)` called
3. `POST /api/cart/add.php` with `{ product_id, quantity }`
4. API adds to session cart: `$_SESSION['cart'][]`
5. Response: `{ success: true }`
6. Cart badge updates

#### Step 3: User Views Cart (cart.html)
1. Page loads `cart.js`
2. `GET /api/cart/view.php` fetches `$_SESSION['cart']`
3. API returns cart items with product details
4. JavaScript displays each item with remove button
5. Total calculated client-side

#### Step 4: User Checks Out (checkout.html)
1. User selects payment method (PayPal/Credit Card)
2. Clicks "Place Order"
3. `POST /api/orders/store.php` with `{ payment_method }`
4. API:
   - Gets cart from session
   - Calculates total
   - Creates order: `INSERT INTO orders (...) VALUES (status='pending', payment_status='paid')`
   - Creates order items: `INSERT INTO order_items (...)`
   - Clears session cart
5. Response: `{ order_id, total, status, payment_status }`
6. Redirect to order-success.html

---

### 8.2 Admin Flow: Manage Products

#### Step 1: Admin Logs In
1. Admin enters credentials on login.html
2. `POST /api/auth/login.php`
3. API checks credentials via `AuthService`
4. Sets session: `$_SESSION['user_role'] = 'admin'`
5. Redirect to admin/dashboard.html

#### Step 2: Admin Views Products (admin/products.html)
1. Page loads `admin/js/products.js`
2. `GET /api/products/index.php` (no pagination params)
3. API returns ALL products with stock_status
4. JavaScript renders table with:
   - Stock status badge
   - Stock toggle switch
   - Edit/Delete buttons

#### Step 3: Admin Toggles Stock
1. Admin flips switch for product #5
2. `toggleStock(5, 'out_of_stock')` called
3. `PUT /api/products/update-stock.php` with `{ id: 5, stock_status: 'out_of_stock' }`
4. API (protected by admin middleware):
   - Calls `$productRepo->updateStockStatus(5, 'out_of_stock')`
   - Executes: `UPDATE products SET stock_status='out_of_stock' WHERE id=5`
5. Response: `{ success: true, message: 'Stock updated' }`
6. Page reloads after 300ms to show new status

#### Step 4: Admin Manages Orders (admin/orders.html)
1. Page loads `admin/js/orders.js`
2. `GET /api/orders/index.php` (requires admin middleware)
3. API returns all orders with user info, status, payment_status
4. JavaScript displays orders with:
   - Payment status badge (green=paid, yellow=pending, red=failed)
   - Status dropdown (pending/paid/cancelled)
   - Items collapse button

#### Step 5: Admin Changes Order Status
1. Admin selects "paid" from dropdown for order #10
2. `updateStatus(10, 'paid')` called
3. `POST /api/orders/update.php` with `{ id: 10, status: 'paid' }`
4. API:
   - `UPDATE orders SET status='paid' WHERE id=10`
5. Dashboard earnings recalculated:
   - Paid orders: ADD to total
   - Cancelled orders: SUBTRACT from total
   - Pending orders: IGNORE

---

### 8.3 Digital Product Download Flow

#### Scenario: Customer Orders Ebook

1. **Order Creation:**
   - Customer adds digital product to cart
   - Completes checkout
   - Order created with `payment_status='paid'` (demo)
   - Order status = 'pending' (admin must approve)

2. **Customer Views Orders:**
   - `GET /api/orders/my.php`
   - API returns orders with:
     ```json
     {
       "id": 10,
       "status": "pending",
       "payment_status": "paid",
       "items": [
         {
           "name": "Ebook",
           "type": "digital",
           "download_link": "https://example.com/ebook.pdf"
         }
       ]
     }
     ```

3. **Download Link Visibility:**
   - `orders.js` checks: `isPaid = order.status === 'paid'`
   - **If status='pending':** No download link shown
   - **If admin changes status to 'paid':** Download link appears

**Code:**
```javascript
const isPaid = (order.status || '').toLowerCase() === 'paid';

itemsHtml = order.items.map(item => `
  <li>
    ${item.name} x ${item.quantity} - $${item.price}
    ${isPaid && item.type === 'digital' && item.download_link ? 
      `<div><a href="${item.download_link}" target="_blank">Download</a></div>` 
      : ''}
  </li>
`);
```

---

## 9. API Endpoints Guide

### Authentication Endpoints

#### POST /api/auth/register.php
**Purpose:** Create new user account

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "customer"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 5,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

**Errors:**
- 400: Email already registered
- 500: Database error

---

#### POST /api/auth/login.php
**Purpose:** Authenticate user and create session

**Request:**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 5,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

**Errors:**
- 401: Invalid credentials

---

#### GET /api/auth/me.php
**Purpose:** Get current logged-in user info

**Middleware:** Requires auth

**Response:**
```json
{
  "success": true,
  "user": {
    "id": 5,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

---

### Product Endpoints

#### GET /api/products/index.php
**Purpose:** List products (with optional pagination)

**Query Params:**
- `page` (optional): Page number
- `per_page` (optional): Items per page (default 12)
- `id` (optional): Get single product

**Response (All):**
```json
[
  {
    "id": 1,
    "name": "Laptop",
    "price": "999.99",
    "type": "physical",
    "stock_status": "in_stock",
    "weight": "2.50",
    "download_link": null
  }
]
```

**Response (Paginated):**
```json
{
  "products": [...],
  "pagination": {
    "current_page": 1,
    "per_page": 12,
    "total": 25,
    "total_pages": 3,
    "has_next": true,
    "has_prev": false
  }
}
```

---

#### POST /api/products/store.php
**Purpose:** Create new product

**Middleware:** Requires admin

**Request:**
```json
{
  "name": "Wireless Mouse",
  "price": 29.99,
  "type": "physical",
  "weight": 0.2
}
```

**Response:**
```json
{
  "success": true,
  "product_id": 10
}
```

---

#### PUT /api/products/update-stock.php
**Purpose:** Toggle product stock status

**Middleware:** Requires admin

**Request:**
```json
{
  "id": 5,
  "stock_status": "out_of_stock"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Stock status updated successfully"
}
```

---

### Cart Endpoints

#### POST /api/cart/add.php
**Purpose:** Add item to cart

**Middleware:** Requires auth

**Request:**
```json
{
  "product_id": 5,
  "quantity": 2
}
```

**Response:**
```json
{
  "success": true,
  "cart_count": 3
}
```

---

#### GET /api/cart/view.php
**Purpose:** View cart contents

**Middleware:** Requires auth

**Response:**
```json
[
  {
    "id": 5,
    "name": "Laptop",
    "price": "999.99",
    "quantity": 1,
    "subtotal": 999.99
  }
]
```

---

### Order Endpoints

#### POST /api/orders/store.php
**Purpose:** Create order from cart

**Middleware:** Requires auth

**Request:**
```json
{
  "payment_method": "paypal"
}
```

**Response:**
```json
{
  "order_id": 15,
  "total": 999.99,
  "status": "pending",
  "payment_status": "paid"
}
```

---

#### GET /api/orders/my.php
**Purpose:** Get logged-in user's orders

**Middleware:** Requires auth

**Response:**
```json
[
  {
    "id": 15,
    "total": "999.99",
    "status": "pending",
    "payment_status": "paid",
    "created_at": "2026-01-01 10:30:00",
    "items": [
      {
        "name": "Laptop",
        "type": "physical",
        "quantity": 1,
        "price": "999.99",
        "download_link": null
      }
    ]
  }
]
```

---

#### GET /api/orders/index.php
**Purpose:** Get all orders (admin)

**Middleware:** Requires admin

**Response:**
```json
[
  {
    "id": 15,
    "totalAmount": "999.99",
    "status": "pending",
    "payment_status": "paid",
    "created_at": "2026-01-01 10:30:00",
    "user": {
      "name": "John Doe",
      "email": "john@example.com"
    },
    "cart": {
      "items": [...]
    }
  }
]
```

---

#### POST /api/orders/update.php
**Purpose:** Update order status

**Middleware:** Requires admin

**Request:**
```json
{
  "id": 15,
  "status": "paid"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order updated"
}
```

---

## 10. Step-by-Step User Flows

### Flow 1: Customer Registration and First Purchase

**Step-by-Step:**

1. **Visit Shop**
   - URL: `http://localhost:8000/`
   - Page loads, `admin-redirect.js` checks if admin (no)
   - `shop.js` fetches products
   - User sees products (some may be out of stock)

2. **Click Register**
   - URL changes to `/register.html`
   - `guest-only-guard.js` checks if logged in (no)
   - User fills form: name, email, password
   - Submits form → `POST /api/auth/register.php`
   - Server creates user with bcrypt-hashed password
   - Response: success
   - Redirects to login

3. **Login**
   - URL: `/login.html`
   - User enters email/password
   - Submits → `POST /api/auth/login.php`
   - Server verifies password with `password_verify()`
   - Creates session: `$_SESSION['user_id']`, `$_SESSION['user_role']`
   - Redirects to shop

4. **Browse Products**
   - Back on `/index.html`
   - User now sees name in navbar (fetched from `/api/auth/me.php`)
   - Pagination shows 12 products per page
   - Out-of-stock products have disabled "Add to Cart" button

5. **Add Product to Cart**
   - User clicks "Add to Cart" on Laptop
   - `addToCart(productId)` → `POST /api/cart/add.php`
   - Server adds to `$_SESSION['cart']`
   - Cart badge shows "1"

6. **View Cart**
   - User clicks cart icon → `/cart.html`
   - `customer-guard.js` verifies login (yes)
   - `cart.js` → `GET /api/cart/view.php`
   - Displays: Laptop x1 - $999.99
   - Shows total

7. **Checkout**
   - User clicks "Proceed to Checkout" → `/checkout.html`
   - Selects payment method (PayPal)
   - Clicks "Place Order"
   - `checkout.js` → `POST /api/orders/store.php`
   - Server:
     - Gets cart from session
     - Creates order with status='pending', payment_status='paid'
     - Creates order_items
     - Clears session cart
   - Redirects to `/order-success.html` with order ID

8. **View Orders**
   - User navigates to `/orders.html`
   - `orders.js` → `GET /api/orders/my.php`
   - Shows order with status "pending"
   - **No download link yet** (status not 'paid')

---

### Flow 2: Admin Manages Order and Stock

**Step-by-Step:**

1. **Admin Login**
   - Admin visits `/login.html`
   - Enters admin credentials
   - `POST /api/auth/login.php`
   - Session: `$_SESSION['user_role'] = 'admin'`
   - Redirects to `/admin/dashboard.html`

2. **Dashboard**
   - `admin-guard.js` verifies admin (yes)
   - Shows total earnings
   - `GET /api/orders/index.php` fetches all orders
   - Earnings = sum of paid orders - sum of cancelled orders
   - Currently $0 (order is pending)

3. **View Products**
   - Admin clicks "Products" → `/admin/products.html`
   - `admin/js/products.js` → `GET /api/products/index.php`
   - Shows table with stock switches
   - All products show "In Stock" with green badge

4. **Mark Product Out of Stock**
   - Admin turns off switch for "Wireless Mouse"
   - `toggleStock(3, 'out_of_stock')` → `PUT /api/products/update-stock.php`
   - Server: `UPDATE products SET stock_status='out_of_stock' WHERE id=3`
   - Page reloads
   - "Wireless Mouse" now shows red "Out of Stock" badge
   - Switch is off

5. **View Orders**
   - Admin clicks "Orders" → `/admin/orders.html`
   - `admin/js/orders.js` → `GET /api/orders/index.php`
   - Shows all orders with:
     - Order #15
     - Customer: John Doe (john@example.com)
     - Total: $999.99
     - Payment Badge: Green "PAID"
     - Status Dropdown: Currently "pending"

6. **Approve Order**
   - Admin changes status dropdown to "paid"
   - `updateStatus(15, 'paid')` → `POST /api/orders/update.php`
   - Server: `UPDATE orders SET status='paid' WHERE id=15`
   - Order card updates
   - Dashboard earnings now shows $999.99

7. **Customer Sees Download Link**
   - Customer refreshes `/orders.html`
   - `GET /api/orders/my.php` returns order with status='paid'
   - `orders.js` checks: `isPaid = order.status === 'paid'` (TRUE)
   - If item is digital, download link appears:
     ```html
     <a href="https://example.com/ebook.pdf" target="_blank">Download</a>
     ```

8. **Cancel Order Later**
   - Admin changes order status to "cancelled"
   - Dashboard earnings = $999.99 - $999.99 = $0.00

---

## Summary

This project demonstrates:
- **OOP principles:** Classes, interfaces, traits, inheritance, polymorphism, encapsulation
- **Design patterns:** Repository pattern, Factory pattern
- **Security:** Password hashing, session management, role-based access
- **Modern PHP:** Type declarations, match expressions, named arguments
- **REST API:** JSON endpoints with proper HTTP status codes
- **Frontend:** Guard-based routing, async/await, Bootstrap UI

**Key Takeaways for Beginners:**
1. **Autoloading** eliminates manual requires
2. **Repositories** separate database logic from business logic
3. **Interfaces** ensure classes follow contracts
4. **Traits** reuse code without inheritance
5. **Guards** protect frontend pages based on auth/role
6. **Sessions** maintain user state across requests
7. **PDO prepared statements** prevent SQL injection
8. **Password hashing** protects user credentials

---

**Next Steps:**
1. Import `database.sql`
2. Update database credentials in API files
3. Start server: `php -S localhost:8000 -t public`
4. Register users, create products, place orders
5. Experiment with stock toggles, order status changes
6. Review code to understand OOP patterns

Happy learning! 🚀
