<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require '../../../autoload.php';
require '../middleware/auth.php';

use App\Database;

try {
    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    $userId = $_SESSION['user_id'];

    // Get orders for this user
    $stmt = $pdo->prepare("
        SELECT 
            o.id,
            o.total,
            o.status,
            o.payment_status,
            o.created_at
        FROM orders o
        WHERE o.user_id = :user_id
        ORDER BY o.created_at DESC
    ");
    $stmt->execute(['user_id' => $userId]);

    $orders = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        // Get order items
        $itemStmt = $pdo->prepare("
            SELECT 
                oi.quantity,
                oi.price,
                p.name,
                p.type,
                p.download_link
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = :order_id
        ");
        $itemStmt->execute(['order_id' => $row['id']]);
        $items = $itemStmt->fetchAll(PDO::FETCH_ASSOC);

        $orders[] = [
            'id' => $row['id'],
            'total' => $row['total'],
            'status' => $row['status'],
            'payment_status' => $row['payment_status'] ?? 'pending',
            'created_at' => $row['created_at'],
            'items' => $items
        ];
    }

    echo json_encode($orders);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
