<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require '../../../autoload.php';
require '../middleware/auth.php';
require '../middleware/admin.php';

use App\Database;

try {
    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    // Check if orders table exists and has data
    $checkStmt = $pdo->query("SELECT COUNT(*) as cnt FROM orders");
    $checkRow = $checkStmt->fetch(PDO::FETCH_ASSOC);
    
    if ($checkRow['cnt'] == 0) {
        http_response_code(200);
        echo json_encode([]);
        exit;
    }

    // Get all orders with user info and items
    $stmt = $pdo->query("
        SELECT 
            o.id,
            o.user_id,
            o.total as totalAmount,
            o.status,
            o.payment_status,
            o.created_at,
            u.name as user_name,
            u.email as user_email
        FROM orders o
        JOIN users u ON o.user_id = u.id
        ORDER BY o.created_at DESC
    ");

    if (!$stmt) {
        throw new Exception("Failed to fetch orders from database");
    }

    $orders = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        // Get order items
        $itemStmt = $pdo->prepare("
            SELECT 
                oi.quantity,
                p.id,
                p.name,
                p.price
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = :order_id
        ");
        $itemStmt->execute(['order_id' => $row['id']]);
        $items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

        $orders[] = [
            'id' => $row['id'],
            'totalAmount' => $row['totalAmount'],
            'status' => $row['status'],
            'payment_status' => $row['payment_status'] ?? 'pending',
            'created_at' => $row['created_at'],
            'user' => [
                'name' => $row['user_name'],
                'email' => $row['user_email']
            ],
            'cart' => [
                'items' => array_map(function($item) {
                    return [
                        'product' => [
                            'id' => $item['id'],
                            'name' => $item['name'],
                            'price' => $item['price']
                        ],
                        'quantity' => (int)$item['quantity']
                    ];
                }, $items)
            ]
        ];
    }

    http_response_code(200);
    echo json_encode($orders);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to load orders: ' . $e->getMessage()
    ]);
}
