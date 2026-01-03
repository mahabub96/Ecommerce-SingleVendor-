PHP + Bootstrap Starter (Ecommerce)
A lightweight PHP e-commerce starter with Bootstrap 5, PDO, and a simple PSR-4 autoloader.

Features
- PHP 8+ with PSR-4 autoloading
- MySQL (PDO) backed database
- Bootstrap 5 UI for admin/customer panels
- Session-based Authentication (admin/customer roles)
- Admin panel: Products CRUD, stock switch, orders management
- Cart & Checkout flow, order items, and payment status
- Digital products with download links visible only when admin marks order as paid
- Simple client-side guards for page protection (admin/customer/guest)

Getting Started

Installation
```bash
# Import database schema (creates users, products, orders)
mysql -u root -p < database.sql
```

Configuration
- Database credentials are currently set directly in API files using the Database class (search for `new Database(...)`). Update the host/username/password/database values in those files or centralize in `app/Database.php` before running.

Development
```bash
# Start PHP built-in server from project root (serves public/)
php -S localhost:8000 -t public
```
Visit http://localhost:8000 to see the app.

Production
- Configure your web server (Apache/Nginx) to point the document root to the `public/` directory.
- Ensure proper PHP-FPM or PHP setup and secure your database credentials.

Project Structure
```
├── app/                        # PHP application classes (entities, repos, services)
│   ├── Auth/                   # AuthService
│   ├── Products/               # Product, PhysicalProduct, DigitalProduct
│   ├── Repositories/           # ProductRepository, OrderRepository, UserRepository
│   ├── Payments/               # Payment implementations
│   ├── Users/                  # User, Admin, Customer
│   └── Traits/                 # Reusable traits (HasId)
├── autoload.php                # PSR-4 autoloader (App\ namespace)
├── database.sql                # Database schema (products, orders, users...)
├── public/                     # Frontend and API endpoints
│   ├── api/                    # REST API endpoints (auth, products, orders, cart)
│   ├── admin/                  # Admin HTML + JS
│   ├── js/                     # Frontend JS (guards, shop, cart, orders)
│   └── *.html                  # Shop pages (index, cart, login, checkout...)
├── code.txt                    # Complete code snapshot (project files concatenated)
└── playbook.md                 # Detailed beginner guide and OOP breakdown
```

Available Commands
```bash
# Import database
mysql -u root -p < database.sql

# Start dev server (serves public/ directory)
php -S localhost:8000 -t public
```

Notes & Testing
- Create an admin user by registering and updating their role in the database: `UPDATE users SET role='admin' WHERE email='you@example.com'`.
- Verify stock switch updates by toggling in admin → Products and confirming the badge and DB value.
- Place an order for a digital product, then set its status to `paid` in admin → Orders; the customer's orders page should then show the download link.

License
MIT License
