<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require '../../../autoload.php';
require '../middleware/auth.php';
require '../middleware/admin.php';

use App\Database;
use App\Repositories\ProductRepository;

try {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($data['id']) || !isset($data['stock_status'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Missing required fields']);
        exit;
    }
    
    $validStatuses = ['in_stock', 'out_of_stock'];
    if (!in_array($data['stock_status'], $validStatuses)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid stock status']);
        exit;
    }
    
    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();
    
    $repo = new ProductRepository($pdo);
    $repo->updateStockStatus((int)$data['id'], $data['stock_status']);
    
    echo json_encode([
        'success' => true,
        'message' => 'Stock status updated successfully'
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Failed to update stock status: ' . $e->getMessage()
    ]);
}
