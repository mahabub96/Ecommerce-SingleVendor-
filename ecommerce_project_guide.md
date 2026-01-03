# E-Commerce Project - 1 Month Development Guide

## Project Overview

**Duration:** 1 Month  
**Tech Stack:**
- **Frontend (Customer):** HTML5, CSS3, Bootstrap 5, Vanilla JavaScript
- **Frontend (Admin):** Volt Bootstrap 5 Admin Dashboard
- **Backend:** Core PHP 8.0+ (OOP with MVC), MySQL
- **Autoloading:** Composer (PSR-4)
- **Payment:** Cash on Delivery, Stripe, PayPal (credentials provided later)

---

## Project Structure (Laravel-Style)

```
ecommerce-project/
│
├── app/
│   ├── Controllers/
│   │   ├── Controller.php (Base)
│   │   ├── HomeController.php
│   │   ├── ProductController.php
│   │   ├── CartController.php
│   │   ├── CheckoutController.php
│   │   └── Admin/
│   │       ├── DashboardController.php
│   │       ├── ProductController.php
│   │       ├── CategoryController.php
│   │       ├── OrderController.php
│   │       └── AuthController.php
│   │
│   ├── Models/
│   │   ├── Model.php (Base)
│   │   ├── Product.php
│   │   ├── Category.php
│   │   ├── Order.php
│   │   ├── OrderItem.php
│   │   └── User.php
│   │
│   └── Helpers/
│       ├── Session.php
│       ├── Validator.php
│       ├── Upload.php
│       └── helpers.php
│
├── database/
│   └── ecommerce_db.sql
│
├── public/
│   ├── index.php (Entry point)
│   ├── assets/
│   │   ├── css/
│   │   ├── js/
│   │   │   ├── cart.js
│   │   │   └── main.js
│   │   └── images/
│   │       ├── products/
│   │       └── categories/
│   └── .htaccess
│
├── resources/
│   └── views/
│       ├── layouts/
│       │   ├── app.php (Customer)
│       │   └── admin.php (Admin)
│       ├── home/
│       ├── shop/
│       ├── cart/
│       ├── checkout/
│       └── admin/
│           ├── dashboard.php
│           ├── products/
│           ├── categories/
│           └── orders/
│
├── routes/
│   ├── web.php
│   └── Router.php
│
├── storage/
│   └── uploads/
│
├── vendor/
│
├── .htaccess
├── composer.json
├── env.php
└── README.md
```

---

## Initial Setup Files

### composer.json
```json
{
    "name": "intern/ecommerce",
    "description": "E-commerce project",
    "type": "project",
    "require": {
        "php": ">=8.0"
    },
    "autoload": {
        "psr-4": {
            "App\\": "app/"
        },
        "files": [
            "app/Helpers/helpers.php"
        ]
    }
}
```

### env.php
```php
<?php
return [
    'APP_NAME' => 'My E-Commerce',
    'APP_URL' => 'http://localhost:8000',
    
    'DB_HOST' => 'localhost',
    'DB_NAME' => 'ecommerce_db',
    'DB_USER' => 'root',
    'DB_PASS' => '',
    
    // Payment credentials (will be added later)
    'STRIPE_PUBLIC_KEY' => '',
    'STRIPE_SECRET_KEY' => '',
    'PAYPAL_CLIENT_ID' => '',
    'PAYPAL_SECRET' => '',
];
```

---

## Database Schema

**Tables Needed:**
1. `categories` - id, name, slug, description, image, status, created_at, updated_at
2. `products` - id, category_id, name, slug, description, price, discount_price, quantity, image, featured, status, created_at, updated_at
3. `product_images` - id, product_id, image_path, is_primary, created_at
4. `users` - id, name, email, password, phone, address, city, country, postal_code, role (admin/customer), status, created_at, updated_at
5. `orders` - id, user_id, order_number, total_amount, payment_method, payment_status, order_status, shipping details, transaction_id, notes, created_at, updated_at
6. `order_items` - id, order_id, product_id, product_name, quantity, price, total, created_at

---

## Week-by-Week Development Plan

### **Week 1: Foundation Setup** (Day 1-7)

#### Day 1-2: Project Setup
- [ ] Create folder structure
- [ ] Install Composer
- [ ] Create `composer.json` with PSR-4 autoloading
- [ ] Create `env.php` for configuration
- [ ] Setup `.htaccess` for clean URLs (root and public folder)
- [ ] Create `public/index.php` as entry point
- [ ] Run `composer install` and test autoloading
- [ ] Initialize Git repository

#### Day 3-4: MVC Core Classes
- [ ] **Create Base Model** (`app/Models/Model.php`)
  - Database connection using PDO
  - CRUD methods: `all()`, `find($id)`, `create($data)`, `update($id, $data)`, `delete($id)`
  - Custom query method: `query($sql, $params)`
  
- [ ] **Create Base Controller** (`app/Controllers/Controller.php`)
  - Method to load views: `view($view, $data)`
  - Method to redirect: `redirect($url)`
  - Method to return JSON: `json($data)`
  - Method to check AJAX request: `isAjax()`
  - Method to get POST data: `input($key)`

- [ ] **Create Router** (`routes/Router.php`)
  - Register GET and POST routes
  - Handle dynamic parameters like `{id}`
  - Dispatch routes to controllers
  - Handle 404 errors

#### Day 5-6: Database & Models
- [ ] Create MySQL database `ecommerce_db`
- [ ] Create all tables with relationships
- [ ] Insert default admin user (email: admin@ecommerce.com, password: admin123)
- [ ] Create model classes extending Base Model:
  - `Product.php` - Add methods like `findBySlug()`, `getFeatured()`, `getByCategory()`
  - `Category.php` - Add methods like `getActive()`, `findBySlug()`
  - `Order.php` - Add methods like `getByUser()`, `getByOrderNumber()`
  - `OrderItem.php` - Add methods like `getByOrder()`
  - `User.php` - Add methods like `findByEmail()`, `authenticate()`

#### Day 7: Helper Classes
- [ ] **Session Helper** - Start session, set, get, has, remove, flash messages
- [ ] **Validator Helper** - Validate required, email, min/max length, numeric
- [ ] **Upload Helper** - Validate file, upload image with unique name
- [ ] **Global helpers.php** - Functions like `env()`, `redirect()`, `old()`, `asset()`

---

### **Week 2: Admin Panel** (Day 8-14)

#### Day 8: Admin Setup & Authentication
- [ ] Download and integrate Volt Bootstrap admin template
- [ ] Create admin layout (`resources/views/layouts/admin.php`)
- [ ] Create `Admin\AuthController`
  - Login page (GET)
  - Login process (POST) - validate email/password, create session
  - Logout functionality
- [ ] Create admin middleware to check if user is logged in

#### Day 9: Admin Dashboard
- [ ] Create `Admin\DashboardController`
- [ ] Dashboard view showing:
  - Total products count
  - Total orders count
  - Total revenue (sum of completed orders)
  - Recent 10 orders
  - Low stock products (quantity < 10)
- [ ] Use cards/widgets from Volt template

#### Day 10-11: Category Management
- [ ] Create `Admin\CategoryController`
- [ ] **Index Page** - List all categories in table with edit/delete buttons
- [ ] **Create Page** - Form with fields: name, description, image upload, status dropdown
- [ ] **Store Method** - Validate input, generate slug, upload image, save to database
- [ ] **Edit Page** - Pre-fill form with existing data
- [ ] **Update Method** - Validate, update slug if name changed, handle new image
- [ ] **Delete Method** - Check if category has products, delete or show error
- [ ] Add pagination (10 per page)
- [ ] Add search functionality

#### Day 12-14: Product Management
- [ ] Create `Admin\ProductController`
- [ ] **Index Page** - List products in table with:
  - Image thumbnail
  - Name, category, price, stock
  - Edit/delete buttons
  - Search by name
  - Filter by category dropdown
  - Pagination (10 per page)
  
- [ ] **Create Page** - Form with fields:
  - Name
  - Category (dropdown)
  - Description (textarea)
  - Price
  - Discount price (optional)
  - Quantity
  - Main image upload
  - Featured checkbox
  - Status (active/inactive)
  
- [ ] **Store Method** - Validate all fields, generate slug, upload image, save product
- [ ] **Edit Page** - Pre-fill form, show current image
- [ ] **Update Method** - Validate, update data, handle new image upload
- [ ] **Delete Method** - Delete product and associated images

---

### **Week 3: Customer Frontend** (Day 15-21)

#### Day 15-16: Layout & Homepage
- [ ] Convert Figma design to HTML/CSS using Bootstrap 5
- [ ] Create customer layout (`resources/views/layouts/app.php`)
- [ ] Create partials:
  - Header with logo and navigation
  - Navigation bar with categories menu and cart icon
  - Footer with links and newsletter
  
- [ ] Create `HomeController`
- [ ] **Homepage** sections:
  - Hero/banner section (static or slider)
  - Featured products (get 8 featured products from DB)
  - Categories showcase (display 4-6 categories)
  - Newsletter signup form
- [ ] Make fully responsive

#### Day 17-18: Shop & Product Pages
- [ ] Create `ProductController`
- [ ] **Shop Page** (`shop/index.php`):
  - Display products in grid (3 or 4 columns)
  - Sidebar with:
    - Category filter (checkboxes or links)
    - Price range filter (optional)
  - Sort by dropdown (latest, price low-high, high-low)
  - Pagination (12 products per page)
  - Show product card with: image, name, price, "Add to Cart" button
  
- [ ] **Category Page** - Same as shop but filtered by category slug
- [ ] **Product Detail Page** (`shop/show.php`):
  - Large product image
  - Product name, price (show discount if available)
  - Description
  - Quantity selector (input with +/- buttons)
  - "Add to Cart" button
  - Related products section (same category, limit 4)

#### Day 19-21: Cart System with AJAX
- [ ] Create `CartController`
- [ ] Store cart in PHP session as array
- [ ] Cart array structure: `[product_id => ['id' => 1, 'name' => '', 'price' => '', 'quantity' => 1, 'image' => '']]`

**AJAX Methods needed:**
- [ ] **Add to Cart** (POST `/cart/add`)
  - Accept product_id and quantity
  - Get product from database
  - Add to cart session or update quantity if exists
  - Return JSON: `{success: true, message: 'Added to cart', cart_count: 5}`
  
- [ ] **Update Cart** (POST `/cart/update`)
  - Accept product_id and new quantity
  - Update session
  - Return JSON: `{success: true, subtotal: 100, total: 100}`
  
- [ ] **Remove from Cart** (POST `/cart/remove`)
  - Accept product_id
  - Remove from session
  - Return JSON: `{success: true, cart_count: 4}`
  
- [ ] **Get Cart Count** (GET `/cart/count`)
  - Return JSON: `{count: 5}`

**Cart Page** (`cart/index.php`):
- [ ] Display cart items in table/list
- [ ] Show: image, name, price, quantity input, subtotal, remove button
- [ ] Show total at bottom
- [ ] "Continue Shopping" and "Proceed to Checkout" buttons
- [ ] If cart empty, show message

**JavaScript** (`public/assets/js/cart.js`):
- [ ] Create Cart object with methods: addToCart(), updateQuantity(), removeItem(), updateCartCount()
- [ ] Use fetch API for AJAX calls
- [ ] Update cart count badge in header
- [ ] Show success notifications (toast or alert)

---

### **Week 4: Checkout & Orders** (Day 22-30)

#### Day 22-23: Checkout Process
- [ ] Create `CheckoutController`
- [ ] **Checkout Page** (`checkout/index.php`):
  - Two-column layout: form on left, order summary on right
  - Billing Information form:
    - Full name
    - Email
    - Phone
    - Address
    - City
    - Country
    - Postal code
  - Payment Method selection (radio buttons):
    - Cash on Delivery
    - Stripe (show when credentials added)
    - PayPal (show when credentials added)
  - Order summary: list items, subtotal, total
  - "Place Order" button

- [ ] **Process Order** (POST `/checkout/process`):
  - Validate all form inputs
  - Check cart is not empty
  - Generate unique order number (e.g., ORD-20250101-1234)
  - Create order in database with status "pending"
  - Create order items
  - Clear cart session
  - Handle payment based on method:
    - **COD**: Set payment_status to "pending", redirect to success
    - **Stripe**: Initialize Stripe payment (implement after credentials)
    - **PayPal**: Initialize PayPal payment (implement after credentials)
  - Redirect to success page

- [ ] **Order Success Page** (`checkout/success.php`):
  - Thank you message
  - Order number
  - Order details summary
  - Payment status
  - "Continue Shopping" button

#### Day 24-25: Payment Integration Setup
- [ ] Create payment service structure (to be completed when credentials provided)
- [ ] Create `app/Services/PaymentInterface.php`
- [ ] Create `app/Services/CashOnDelivery.php`
- [ ] Create `app/Services/StripePayment.php` (skeleton only)
- [ ] Create `app/Services/PayPalPayment.php` (skeleton only)
- [ ] Update `env.php` to include payment keys (empty for now)

**Note:** Stripe and PayPal integration will use their PHP SDKs. You'll need to:
- Add Stripe SDK: `composer require stripe/stripe-php`
- Add PayPal SDK: `composer require paypal/rest-api-sdk-php`
- Implement payment processing logic when credentials are provided

#### Day 26-27: Admin Order Management
- [ ] Create `Admin\OrderController`
- [ ] **Orders List Page** (`admin/orders/index.php`):
  - Table showing: order number, customer name, total, payment method, status, date
  - Filter by order status (all, pending, processing, delivered, cancelled)
  - Filter by payment method
  - Search by order number or customer name
  - Pagination
  
- [ ] **Order Detail Page** (`admin/orders/show.php`):
  - Order information (number, date, status)
  - Customer details (name, email, phone, address)
  - Order items table (product, quantity, price, total)
  - Payment information (method, status, transaction ID)
  - Update order status dropdown with save button
  - Update payment status dropdown with save button
  - Print invoice button (optional)

- [ ] **Update Order Status** (POST `/admin/orders/update-status/{id}`)
  - Update order_status in database
  - Show success message

#### Day 28: Testing & Bug Fixes
- [ ] Test all admin CRUD operations
- [ ] Test product browsing, filtering, sorting
- [ ] Test cart: add, update, remove items
- [ ] Test checkout with Cash on Delivery
- [ ] Test form validations
- [ ] Test image uploads
- [ ] Test responsive design on mobile
- [ ] Fix any bugs found

#### Day 29: Polish & Documentation
- [ ] Add loading spinners for AJAX requests
- [ ] Add proper error messages
- [ ] Add success notifications
- [ ] Improve UI/UX
- [ ] Add "Back to Top" button
- [ ] Optimize images
- [ ] Test on different browsers

#### Day 30: Final Review & Deployment Prep
- [ ] Create README.md with:
  - Project description
  - Installation instructions
  - Database setup steps
  - Admin login credentials
  - Features list
- [ ] Clean up commented code
- [ ] Check all console errors
- [ ] Prepare for deployment
- [ ] Create database backup

---

## Key Features Summary

### Customer Features
✅ Browse products by category  
✅ Search and filter products  
✅ View product details  
✅ Add to cart (AJAX)  
✅ Update cart quantities  
✅ Remove cart items  
✅ Checkout process  
✅ Multiple payment options  
✅ Order confirmation  

### Admin Features
✅ Secure login  
✅ Dashboard with statistics  
✅ Category management (CRUD)  
✅ Product management (CRUD)  
✅ Image uploads  
✅ Order management  
✅ Update order status  
✅ Search and filter  

### Technical Features
✅ MVC architecture  
✅ PSR-4 autoloading  
✅ OOP PHP 8.0+  
✅ MySQL with proper relations  
✅ AJAX cart functionality  
✅ Session management  
✅ Form validation  
✅ Clean URLs  
✅ Responsive design  

---

## Routes Summary

**Customer Routes:**
- `/` - Homepage
- `/shop` - All products
- `/product/{id}` - Product detail
- `/category/{slug}` - Products by category
- `/cart` - Cart page
- `/cart/add` - Add to cart (AJAX)
- `/cart/update` - Update cart (AJAX)
- `/cart/remove` - Remove from cart (AJAX)
- `/checkout` - Checkout page
- `/checkout/process` - Process order
- `/order/success/{id}` - Order success

**Admin Routes:**
- `/admin/login` - Admin login
- `/admin` - Dashboard
- `/admin/categories` - List categories
- `/admin/categories/create` - Create category
- `/admin/categories/edit/{id}` - Edit category
- `/admin/products` - List products
- `/admin/products/create` - Create product
- `/admin/products/edit/{id}` - Edit product
- `/admin/orders` - List orders
- `/admin/orders/show/{id}` - Order details
- `/admin/orders/update-status/{id}` - Update status

---

## Tips for Success

1. **Follow the timeline strictly** - 1 week per major section
2. **Test frequently** - Don't wait until the end
3. **Commit to Git daily** - Track your progress
4. **Use Bootstrap components** - Don't reinvent the wheel
5. **Keep it simple** - Focus on core functionality first
6. **Ask for help early** - Don't get stuck for too long
7. **Document as you go** - Add comments and notes
8. **Mobile-first approach** - Test responsive design often

---

## Common Challenges & Solutions

**Challenge:** Clean URLs not working  
**Solution:** Check `.htaccess` and Apache `mod_rewrite` is enabled

**Challenge:** Autoloading not working  
**Solution:** Run `composer dump-autoload` after creating new classes

**Challenge:** Images not uploading  
**Solution:** Check folder permissions (755), file size limits in `php.ini`

**Challenge:** Session cart lost  
**Solution:** Ensure `session_start()` is called in `index.php`

**Challenge:** AJAX not working  
**Solution:** Check browser console for errors, verify URL paths

Good luck with the project! 🚀