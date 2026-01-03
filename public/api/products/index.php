<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require '../../../autoload.php';

use App\Database;
use App\Repositories\ProductRepository;

try {
    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    $repo = new ProductRepository($pdo);
    
    // Check if specific product ID is requested
    if (isset($_GET['id'])) {
        $product = $repo->find((int)$_GET['id']);
        if (!$product) {
            http_response_code(404);
            echo json_encode(['error' => 'Product not found']);
            exit;
        }
        
        // Get product details from database directly
        $stmt = $pdo->prepare('SELECT * FROM products WHERE id = :id');
        $stmt->execute(['id' => $_GET['id']]);
        $productData = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode($productData);
        exit;
    }
    
    // Check if pagination is requested
    if (isset($_GET['page'])) {
        $page = max(1, (int)$_GET['page']);
        $perPage = isset($_GET['per_page']) ? max(1, min(50, (int)$_GET['per_page'])) : 12;
        
        $products = $repo->findWithPagination($page, $perPage);
        $total = $repo->getTotalCount();
        $totalPages = ceil($total / $perPage);
        
        // Convert products to array for JSON
        $productsArray = array_map(function($product) {
            return [
                'id' => $product->getId(),
                'name' => $product->getName(),
                'price' => $product->getPrice()
            ];
        }, $products);
        
        // Get full details including stock status
        $detailedProducts = [];
        foreach ($productsArray as $p) {
            $stmt = $pdo->prepare('SELECT * FROM products WHERE id = :id');
            $stmt->execute(['id' => $p['id']]);
            $detailedProducts[] = $stmt->fetch(PDO::FETCH_ASSOC);
        }
        
        echo json_encode([
            'products' => $detailedProducts,
            'pagination' => [
                'current_page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'total_pages' => $totalPages,
                'has_next' => $page < $totalPages,
                'has_prev' => $page > 1
            ]
        ]);
        exit;
    }
    
    // Get all products with full fields (including stock_status)
    $stmt = $pdo->query('SELECT * FROM products ORDER BY created_at DESC');
    $allProducts = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($allProducts);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
