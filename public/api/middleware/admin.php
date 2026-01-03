<?php
require __DIR__ . '/auth.php';

if ($_SESSION['role'] !== 'admin') {
    http_response_code(403);
    echo json_encode(['error' => 'Admin access only']);
    exit;
}

