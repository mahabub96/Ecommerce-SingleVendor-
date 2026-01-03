<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require '../../../autoload.php';
require '../middleware/auth.php';
require '../middleware/admin.php';

use App\Database;

try {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['id']) || !isset($data['status'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Order ID and status are required']);
        exit;
    }

    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    $stmt = $pdo->prepare(
        "UPDATE orders SET status = :status WHERE id = :id"
    );

    $stmt->execute([
        'id' => $data['id'],
        'status' => $data['status']
    ]);

    echo json_encode(['message' => 'Order status updated']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
