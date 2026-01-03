<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET');
header('Access-Control-Allow-Headers: Content-Type');

require '../middleware/auth.php';

try {
    $cart = $_SESSION['cart'] ?? [];

    $subtotal = 0;
    foreach ($cart as $item) {
        $subtotal += $item['price'] * $item['quantity'];
    }

    $tax = $subtotal * 0.10;
    $total = $subtotal + $tax;

    echo json_encode([
        'items'    => array_values($cart),
        'subtotal'=> $subtotal,
        'tax'     => $tax,
        'total'   => $total
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
