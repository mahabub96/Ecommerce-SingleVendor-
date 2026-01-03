<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require '../../../autoload.php';
require '../middleware/auth.php';

use App\Database;
use App\Repositories\ProductRepository;

try {
    $data = json_decode(file_get_contents('php://input'), true);

    $productId = (int)$data['product_id'];
    $quantity  = (int)($data['quantity'] ?? 1);
    $replace   = isset($data['replace']) && $data['replace'] === true;

    if (!isset($_SESSION['cart'])) {
        $_SESSION['cart'] = [];
    }

    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    $productRepo = new ProductRepository($pdo);
    $product = $productRepo->find($productId);

    if (!$product) {
        http_response_code(404);
        echo json_encode(['error' => 'Product not found']);
        exit;
    }

    if ($replace) {
        // Replace quantity instead of adding
        $_SESSION['cart'][$productId] = [
            'id'       => $product->getId(),
            'name'     => $product->getName(),
            'price'    => $product->getPrice(),
            'quantity' => $quantity
        ];
    } else {
        // Add to existing quantity
        if (isset($_SESSION['cart'][$productId])) {
            $_SESSION['cart'][$productId]['quantity'] += $quantity;
        } else {
            $_SESSION['cart'][$productId] = [
                'id'       => $product->getId(),
                'name'     => $product->getName(),
                'price'    => $product->getPrice(),
                'quantity' => $quantity
            ];
        }
    }

    echo json_encode([
        'message' => 'Product added to cart',
        'cart' => array_values($_SESSION['cart'])
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
