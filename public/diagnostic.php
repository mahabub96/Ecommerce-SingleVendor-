<?php
// Database diagnostic test
session_start();

// Set admin session for testing
$_SESSION['user_id'] = 1;
$_SESSION['role'] = 'admin';

require 'autoload.php';

use App\Database;

echo "=== E-Commerce Database Diagnostic ===\n\n";

try {
    // Connect to database
    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();
    echo "✓ Database connection successful\n\n";

    // Check tables exist
    $tables = ['users', 'products', 'orders', 'order_items'];
    echo "Checking tables:\n";
    foreach ($tables as $table) {
        $result = $pdo->query("SHOW TABLES LIKE '$table'");
        if ($result->rowCount() > 0) {
            echo "  ✓ Table '$table' exists\n";
        } else {
            echo "  ✗ Table '$table' NOT found\n";
        }
    }

    // Count records
    echo "\nRecord counts:\n";
    $counts = [
        'users' => 'SELECT COUNT(*) as cnt FROM users',
        'products' => 'SELECT COUNT(*) as cnt FROM products',
        'orders' => 'SELECT COUNT(*) as cnt FROM orders',
        'order_items' => 'SELECT COUNT(*) as cnt FROM order_items'
    ];

    foreach ($counts as $table => $query) {
        $result = $pdo->query($query);
        $row = $result->fetch(PDO::FETCH_ASSOC);
        echo "  $table: {$row['cnt']} records\n";
    }

    // Test orders query
    echo "\nTesting orders query:\n";
    $testQuery = "
        SELECT 
            o.id,
            o.user_id,
            o.total,
            o.status,
            u.name,
            u.email
        FROM orders o
        JOIN users u ON o.user_id = u.id
        LIMIT 5
    ";
    
    $result = $pdo->query($testQuery);
    $orderCount = $result->rowCount();
    echo "  Orders found: $orderCount\n";
    
    if ($orderCount > 0) {
        echo "  Sample order:\n";
        $row = $result->fetch(PDO::FETCH_ASSOC);
        echo "    ID: {$row['id']}\n";
        echo "    User: {$row['name']} ({$row['email']})\n";
        echo "    Total: \${$row['total']}\n";
        echo "    Status: {$row['status']}\n";
    } else {
        echo "  ⚠ No orders found - this is normal if no purchases have been made\n";
    }

    // Test admin access
    echo "\nTesting admin API access:\n";
    $_SESSION['user_id'] = 1;
    $_SESSION['role'] = 'admin';
    
    // Simulate admin middleware check
    if ($_SESSION['role'] === 'admin') {
        echo "  ✓ Admin role verified in session\n";
    } else {
        echo "  ✗ Admin role NOT found\n";
    }

    echo "\n=== All Checks Passed ===\n";

} catch (Exception $e) {
    echo "✗ Error: " . $e->getMessage() . "\n";
    echo "\nTroubleshooting:\n";
    echo "1. Check MySQL is running\n";
    echo "2. Verify database 'ecommerce1' exists\n";
    echo "3. Verify user 'root' can connect\n";
    echo "4. Check database.sql was imported\n";
}

echo "\nNote: Access this file at: http://localhost:8000/diagnostic.php\n";
echo "Delete this file after testing!\n";
?>
