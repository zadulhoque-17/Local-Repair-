<?php
require_once __DIR__ . '/../db.php';

$jsonDb = getJsonDb();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    echo json_encode($jsonDb['reviews'] ?? []);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $newRev = array_merge([
        'id' => 'rev-' . time(),
        'date' => 'Just now',
        'verifiedBooking' => true
    ], $input);

    array_unshift($jsonDb['reviews'], $newRev);
    saveJsonDb($jsonDb);

    echo json_encode(['success' => true, 'review' => $newRev]);
    exit;
}
