<?php
declare(strict_types=1);

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require '../../../autoload.php';
require '../middleware/auth.php';

use App\Database;
use App\Repositories\ProductRepository;

try {
    // Get request body
    $data = json_decode(file_get_contents('php://input'), true);
    $paymentMethod = $data['payment_method'] ?? null;

    if (!$paymentMethod) {
        http_response_code(422);
        echo json_encode(['error' => 'Payment method required']);
        exit;
    }

    // Get cart from session
    $cart = $_SESSION['cart'] ?? [];

    if (empty($cart)) {
        http_response_code(400);
        echo json_encode(['error' => 'Cart is empty']);
        exit;
    }

    // DB connection
    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    // Calculate total
    $total = 0;
    foreach ($cart as $item) {
        $total += $item['price'] * $item['quantity'];
    }

    // Create order
    $stmt = $pdo->prepare(
        'INSERT INTO orders (user_id, total, status, payment_status) VALUES (:user_id, :total, :status, :payment_status)'
    );
    
    $stmt->execute([
        'user_id' => $_SESSION['user_id'],
        'total' => $total,
        'status' => 'pending',
        'payment_status' => 'paid'  // Mark as paid immediately after successful checkout
    ]);

    $orderId = (int)$pdo->lastInsertId();

    // Insert order items
    $itemStmt = $pdo->prepare(
        'INSERT INTO order_items (order_id, product_id, price, quantity) 
         VALUES (:order_id, :product_id, :price, :quantity)'
    );

    foreach ($cart as $item) {
        $itemStmt->execute([
            'order_id' => $orderId,
            'product_id' => $item['id'],
            'price' => $item['price'],
            'quantity' => $item['quantity']
        ]);
    }

    // Clear cart after order
    $_SESSION['cart'] = [];

    // Response
    echo json_encode([
        'order_id' => $orderId,
        'total' => $total,
        'status' => 'pending',
        'payment_status' => 'paid'
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
