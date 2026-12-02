<?php
require_once __DIR__ . '/../db.php';

$input = json_decode(file_get_contents('php://input'), true);

$emailOrPhone = trim($input['emailOrPhone'] ?? '');
$role = trim($input['role'] ?? 'customer');
$adminPin = trim($input['adminPin'] ?? '');

if (empty($emailOrPhone) && $role !== 'admin') {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Phone number or email is required.']);
    exit;
}

// 1. Admin Login
if ($role === 'admin') {
    if ($adminPin === '2026' || $adminPin === 'admin' || $adminPin === '1234') {
        echo json_encode([
            'success' => true,
            'user' => [
                'id' => 'admin-1',
                'name' => 'LocalRepair Operations Admin',
                'phone' => '01700000000',
                'role' => 'admin',
                'area' => 'Dhaka Central'
            ]
        ]);
        exit;
    } else {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Invalid Admin Security PIN (Use: 2026)']);
        exit;
    }
}

// 2. MySQL Path (if PDO connected)
if ($pdo) {
    try {
        if ($role === 'technician') {
            $stmt = $pdo->prepare("SELECT * FROM technicians WHERE phone = ? OR email = ? LIMIT 1");
            $stmt->execute([$emailOrPhone, $emailOrPhone]);
            $tech = $stmt->fetch();

            if ($tech) {
                echo json_encode([
                    'success' => true,
                    'user' => [
                        'id' => $tech['id'],
                        'name' => $tech['name'],
                        'phone' => $tech['phone'],
                        'email' => $tech['email'],
                        'role' => 'technician',
                        'avatar' => $tech['avatar'],
                        'area' => explode(',', $tech['areas_served'])[0] ?? 'Dhanmondi',
                        'verificationStatus' => $tech['verification_status']
                    ]
                ]);
                exit;
            }
        } else {
            $stmt = $pdo->prepare("SELECT * FROM users WHERE (phone = ? OR email = ?) AND role = 'customer' LIMIT 1");
            $stmt->execute([$emailOrPhone, $emailOrPhone]);
            $user = $stmt->fetch();

            if ($user) {
                echo json_encode([
                    'success' => true,
                    'user' => [
                        'id' => $user['id'],
                        'name' => $user['name'],
                        'phone' => $user['phone'],
                        'email' => $user['email'],
                        'role' => 'customer',
                        'customerType' => $user['customer_type'] ?? 'household',
                        'area' => $user['area'],
                        'address' => $user['address']
                    ]
                ]);
                exit;
            }
        }
    } catch (Exception $e) {
        // Fallback to JSON below
    }
}

// 3. JSON DB Fallback (Always functional even without MySQL setup)
$jsonDb = getJsonDb();

if ($role === 'technician') {
    foreach ($jsonDb['technicians'] as $t) {
        if ($t['phone'] === $emailOrPhone || strcasecmp($t['email'] ?? '', $emailOrPhone) === 0) {
            echo json_encode([
                'success' => true,
                'user' => [
                    'id' => $t['id'],
                    'name' => $t['name'],
                    'phone' => $t['phone'],
                    'email' => $t['email'],
                    'role' => 'technician',
                    'avatar' => $t['avatar'] ?? '',
                    'area' => $t['areasServed'][0] ?? 'Dhanmondi',
                    'verificationStatus' => $t['verificationStatus'] ?? 'verified'
                ]
            ]);
            exit;
        }
    }
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => "No technician account found with phone number $emailOrPhone. Please register first."]);
    exit;
} else {
    foreach ($jsonDb['users'] as $u) {
        if ($u['role'] === 'customer' && ($u['phone'] === $emailOrPhone || strcasecmp($u['email'] ?? '', $emailOrPhone) === 0)) {
            echo json_encode([
                'success' => true,
                'user' => $u
            ]);
            exit;
        }
    }
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => "No customer account found with phone number $emailOrPhone. Please register first."]);
    exit;
}
