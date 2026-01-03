<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require '../../../autoload.php';
require '../middleware/auth.php';
require '../middleware/admin.php';

use App\Database;
use App\Repositories\ProductRepository;

try {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Product ID is required']);
        exit;
    }

    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    $repo = new ProductRepository($pdo);
    $repo->delete((int)$data['id']);

    echo json_encode([
        'success' => true,
        'message' => 'Product deleted successfully'
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
