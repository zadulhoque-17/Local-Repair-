<?php
// LocalRepair XAMPP Database Connection Handler
// Connects to MySQL if available, with automatic JSON database fallback

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$db_host = "localhost";
$db_user = "root";
$db_pass = "";
$db_name = "localrepair";

$json_db_path = __DIR__ . '/../database.json';

// Function to get data from database.json fallback
function getJsonDb() {
    global $json_db_path;
    if (file_exists($json_db_path)) {
        $content = file_get_contents($json_db_path);
        return json_decode($content, true);
    }
    return [
        'users' => [],
        'technicians' => [],
        'services' => [],
        'bookings' => [],
        'jobs' => [],
        'reviews' => [],
        'notifications' => []
    ];
}

// Function to save data to database.json fallback
function saveJsonDb($data) {
    global $json_db_path;
    file_put_contents($json_db_path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// Attempt MySQL PDO connection
$pdo = null;
try {
    $pdo = new PDO("mysql:host=$db_host;dbname=$db_name;charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (Exception $e) {
    // MySQL not reachable or database not yet imported in phpMyAdmin
    // We will seamlessly use database.json as the persistent data store
    $pdo = null;
}
