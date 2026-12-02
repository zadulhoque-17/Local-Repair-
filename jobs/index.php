<?php
require_once __DIR__ . '/../db.php';

$jsonDb = getJsonDb();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    echo json_encode($jsonDb['jobs'] ?? []);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $newJob = array_merge([
        'id' => 'job-' . substr(strval(time()), -4),
        'status' => 'open',
        'createdAt' => date('Y-m-d H:i'),
        'bids' => []
    ], $input);

    array_unshift($jsonDb['jobs'], $newJob);
    saveJsonDb($jsonDb);

    echo json_encode(['success' => true, 'job' => $newJob]);
    exit;
}
