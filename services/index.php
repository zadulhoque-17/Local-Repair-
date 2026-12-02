<?php
require_once __DIR__ . '/../db.php';

$jsonDb = getJsonDb();
echo json_encode($jsonDb['services'] ?? []);
exit;
