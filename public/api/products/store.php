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
use App\Products\PhysicalProduct;
use App\Products\DigitalProduct;

try {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['name']) || !isset($data['price']) || !isset($data['type'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Name, price and type are required']);
        exit;
    }

    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    $repo = new ProductRepository($pdo);

    if ($data['type'] === 'physical') {
        $weight = (float)($data['weight'] ?? 0);
        $product = new PhysicalProduct($data['name'], (float)$data['price'], $weight);
    } else {
        $downloadLink = $data['download_link'] ?? '';
        $product = new DigitalProduct($data['name'], (float)$data['price'], $downloadLink);
    }

    $repo->save($product);

    http_response_code(201);
    echo json_encode([
        'success' => true,
        'message' => 'Product added successfully',
        'id' => $product->getId()
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}
