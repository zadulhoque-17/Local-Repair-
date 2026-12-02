<?php
require_once __DIR__ . '/../db.php';

$input = json_decode(file_get_contents('php://input'), true);

$role = trim($input['role'] ?? 'customer');
$name = trim($input['name'] ?? '');
$phone = trim($input['phone'] ?? '');
$email = trim($input['email'] ?? '');
$area = trim($input['area'] ?? 'Dhanmondi');
$address = trim($input['address'] ?? '');
$customerType = trim($input['customerType'] ?? 'household');

if (empty($name) || empty($phone)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Name and 11-digit phone number are required.']);
    exit;
}

// 1. Technician Registration
if ($role === 'technician') {
    $primaryCategory = trim($input['primaryCategory'] ?? 'ac');
    $experienceYears = intval($input['experienceYears'] ?? 3);
    $hourlyRate = intval($input['hourlyRate'] ?? 550);
    $nidNumber = trim($input['nidNumber'] ?? '1990269001827491');
    $tradeCert = trim($input['tradeCertName'] ?? 'BMET / Trade Vocational License');

    $newTechId = 'tech-' . substr(strval(time()), -4);

    // Try MySQL
    if ($pdo) {
        try {
            $stmt = $pdo->prepare("INSERT INTO technicians (id, name, phone, email, primary_category, experience_years, hourly_rate, areas_served, nid_number, trade_cert_name, verification_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')");
            $stmt->execute([$newTechId, $name, $phone, $email, $primaryCategory, $experienceYears, $hourlyRate, $area, $nidNumber, $tradeCert]);
        } catch (Exception $e) {
            // Handled via JSON sync
        }
    }

    // Always sync with database.json
    $jsonDb = getJsonDb();
    $newTech = [
        'id' => $newTechId,
        'name' => $name,
        'phone' => $phone,
        'email' => $email ?: "$phone@localrepair.bd",
        'avatar' => '',
        'primaryCategory' => $primaryCategory,
        'experienceYears' => $experienceYears,
        'hourlyRate' => $hourlyRate,
        'areasServed' => [$area],
        'nidVerified' => false,
        'tradeCertified' => false,
        'rating' => 0,
        'totalReviews' => 0,
        'completedJobs' => 0,
        'verificationStatus' => 'pending',
        'verificationDoc' => [
            'nidNumber' => $nidNumber,
            'nidDocName' => "NID_" . preg_replace('/\s+/', '_', $name) . "_Card.pdf",
            'tradeCertName' => $tradeCert,
            'submittedAt' => date('Y-m-d')
        ],
        'availability' => 'available'
    ];

    array_unshift($jsonDb['technicians'], $newTech);
    saveJsonDb($jsonDb);

    echo json_encode([
        'success' => true,
        'user' => [
            'id' => $newTechId,
            'name' => $name,
            'phone' => $phone,
            'email' => $email,
            'role' => 'technician',
            'area' => $area,
            'verificationStatus' => 'pending'
        ],
        'technician' => $newTech
    ]);
    exit;
}

// 2. Customer Registration
$newCustId = 'cust-' . substr(strval(time()), -4);

if ($pdo) {
    try {
        $stmt = $pdo->prepare("INSERT INTO users (id, name, email, phone, role, customer_type, area, address) VALUES (?, ?, ?, ?, 'customer', ?, ?, ?)");
        $stmt->execute([$newCustId, $name, $email, $phone, $customerType, $area, $address]);
    } catch (Exception $e) {
        // Handled via JSON sync
    }
}

$jsonDb = getJsonDb();
$newCust = [
    'id' => $newCustId,
    'name' => $name,
    'phone' => $phone,
    'email' => $email ?: "$phone@customer.bd",
    'role' => 'customer',
    'customerType' => $customerType,
    'area' => $area,
    'address' => $address,
    'createdAt' => date('Y-m-d')
];

$jsonDb['users'][] = $newCust;
saveJsonDb($jsonDb);

echo json_encode([
    'success' => true,
    'user' => $newCust
]);
