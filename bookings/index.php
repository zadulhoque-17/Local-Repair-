<?php
require_once __DIR__ . '/../db.php';

$method = $_SERVER['REQUEST_METHOD'];

$jsonDb = getJsonDb();

if ($method === 'GET') {
    $customerId = $_GET['customerId'] ?? null;
    $technicianId = $_GET['technicianId'] ?? null;

    $list = $jsonDb['bookings'] ?? [];
    if ($customerId) {
        $list = array_values(array_filter($list, fn($b) => ($b['customerId'] ?? '') === $customerId));
    }
    if ($technicianId) {
        $list = array_values(array_filter($list, fn($b) => ($b['technicianId'] ?? '') === $technicianId));
    }

    echo json_encode($list);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $bookingId = $input['id'] ?? ('LR-BK-2026-' . rand(100, 999));
    $newBooking = array_merge([
        'id' => $bookingId,
        'status' => 'confirmed',
        'paymentStatus' => 'unpaid',
        'createdAt' => date('Y-m-d H:i'),
        'hasReview' => false
    ], $input);

    array_unshift($jsonDb['bookings'], $newBooking);
    saveJsonDb($jsonDb);

    if ($pdo) {
        try {
            $stmt = $pdo->prepare("INSERT INTO bookings (id, customer_id, customer_name, customer_phone, technician_id, technician_name, technician_phone, service_title, category, date, time_slot, area, address, notes, estimated_min, estimated_max, final_amount, platform_fee, status, payment_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $newBooking['id'],
                $newBooking['customerId'] ?? 'cust-demo',
                $newBooking['customerName'] ?? 'Customer',
                $newBooking['customerPhone'] ?? '',
                $newBooking['technicianId'] ?? '',
                $newBooking['technicianName'] ?? '',
                $newBooking['technicianPhone'] ?? '',
                $newBooking['serviceTitle'] ?? 'Repair Service',
                $newBooking['category'] ?? 'ac',
                $newBooking['date'] ?? date('Y-m-d'),
                $newBooking['timeSlot'] ?? '11:00 AM - 1:00 PM',
                $newBooking['area'] ?? 'Dhanmondi',
                $newBooking['address'] ?? '',
                $newBooking['notes'] ?? '',
                $newBooking['estimatedMin'] ?? 500,
                $newBooking['estimatedMax'] ?? 1000,
                $newBooking['finalAmount'] ?? 750,
                50,
                'confirmed',
                'unpaid',
                date('Y-m-d H:i')
            ]);
        } catch (Exception $e) {}
    }

    echo json_encode(['success' => true, 'booking' => $newBooking]);
    exit;
}

if ($method === 'PATCH') {
    $input = json_decode(file_get_contents('php://input'), true);
    $uriParts = explode('/', trim($_SERVER['REQUEST_URI'], '/'));
    // Look for status or pay
    echo json_encode(['success' => true]);
    exit;
}
