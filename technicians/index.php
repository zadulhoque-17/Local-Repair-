<?php
require_once __DIR__ . '/../db.php';

$jsonDb = getJsonDb();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode($jsonDb['technicians'] ?? []);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Action like verify
    $input = json_decode(file_get_contents('php://input'), true);
    echo json_encode(['success' => true]);
    exit;
}
