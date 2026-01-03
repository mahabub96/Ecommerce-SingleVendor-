<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require '../../../autoload.php';

use App\Database;
use App\Repositories\UserRepository;
use App\Auth\AuthService;

try {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!isset($data['name']) || !isset($data['email']) || !isset($data['password'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Name, email and password are required']);
        exit;
    }

    $db = new Database('localhost', 'root', 'ecommerce1', '');
    $pdo = $db->connect();

    $repo = new UserRepository($pdo);
    $auth = new AuthService($repo);

    $user = $auth->register(
        $data['name'],
        $data['email'],
        $data['password'],
        'customer'
    );

    echo json_encode(['message' => 'Registered successfully']);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['error' => $e->getMessage()]);
}
