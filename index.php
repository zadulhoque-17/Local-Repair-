<?php
/*
 * LocalRepair REST API (PHP + MySQL) - single entry point for every /api/... URL.
 * Same routes as the Node server (server.ts), but all data lives in MySQL.
 */
require_once __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$pos = strpos($path, '/api/');
$route = $pos === false ? '' : substr($path, $pos + 5);
$route = preg_replace('#^index\.php/?#', '', trim($route, '/'));
$seg = $route === '' ? [] : explode('/', $route);
$a = $seg[0] ?? '';
$b = $seg[1] ?? '';
$c = $seg[2] ?? '';
$in = ($method === 'GET' || $method === 'DELETE') ? [] : lr_input();

function lr_session($user = false) {
    if (session_status() !== PHP_SESSION_ACTIVE) session_start();
    if ($user === null) { $_SESSION = []; session_destroy(); return null; }
    if ($user !== false) $_SESSION['user'] = $user;
    $u = $_SESSION['user'] ?? null;
    session_write_close();
    return $u;
}

// ---------- diagnostics ----------
if ($a === 'status' || $a === 'health') {
    $pdo = lr_pdo();
    $out = ['success' => true, 'database' => DB_NAME, 'connected' => true, 'tables' => []];
    foreach (['users', 'technicians', 'services', 'bookings', 'jobs', 'job_bids', 'reviews', 'notifications'] as $t) {
        $count = (int)$pdo->query("SELECT COUNT(*) AS n FROM `$t`")->fetch()['n'];
        $latest = $pdo->query("SELECT id, updated_at FROM `$t` ORDER BY updated_at DESC, id DESC LIMIT 5")->fetchAll();
        $out['tables'][$t] = ['rows' => $count, 'latest' => $latest];
    }
    lr_out($out);
}

// ---------- full state (used when the website opens) ----------
if ($a === 'state' && $method === 'GET') {
    lr_out([
        'success' => true,
        'technicians' => lr_list('technicians'),
        'services' => lr_list('services'),
        'bookings' => lr_list('bookings'),
        'jobs' => lr_list('jobs'),
        'reviews' => lr_list('reviews'),
        'notifications' => lr_list('notifications'),
    ]);
}

// ---------- save a whole collection (used after every change in the website) ----------
if ($a === 'sync' && $method === 'POST') {
    if (!in_array($b, LR_SYNC_TABLES, true)) lr_fail('Unknown collection.', 404);
    $items = isset($in['items']) && is_array($in['items']) ? $in['items'] : [];
    $pdo = lr_pdo();
    $pdo->beginTransaction();
    try {
        $n = 0;
        foreach ($items as $i => $rec) {
            if (!is_array($rec) || empty($rec['id'])) continue;
            lr_save($b, $rec, $i);
            $n++;
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        lr_fail('Could not save to MySQL: ' . $e->getMessage(), 500);
    }
    lr_out(['success' => true, 'saved' => $n]);
}

// ---------- authentication ----------
if ($a === 'auth' && $b === 'session' && $method === 'GET') {
    $u = lr_session();
    lr_out($u ? ['success' => true, 'user' => $u] : ['success' => false], $u ? 200 : 401);
}
if ($a === 'auth' && $b === 'logout' && $method === 'POST') {
    lr_session(null);
    lr_out(['success' => true]);
}

if ($a === 'auth' && $b === 'login' && $method === 'POST') {
    $emailOrPhone = trim((string)($in['emailOrPhone'] ?? ''));
    $role = $in['role'] ?? 'customer';
    $pin = (string)($in['adminPin'] ?? '');
    if ($role === 'admin') {
        if (in_array($pin, ['2026', 'admin', '1234'], true)) {
            $admins = lr_list('users', "WHERE role = 'admin'");
            $user = $admins ? $admins[0] : ['id' => 'admin-1', 'name' => 'LocalRepair Operations Admin', 'nameBn' => 'অ্যাডমিন', 'phone' => '01700000000', 'email' => 'admin@localrepair.bd', 'role' => 'admin', 'area' => 'Dhaka Central', 'avatar' => ''];
            lr_session($user);
            lr_out(['success' => true, 'user' => $user]);
        }
        lr_fail('Invalid Admin Security PIN (Use: 2026)', 401);
    }
    if ($role === 'technician') {
        $t = lr_list('technicians', 'WHERE phone = ? OR LOWER(email) = LOWER(?)', [$emailOrPhone, $emailOrPhone]);
        if ($t) {
            $t = $t[0];
            $user = ['id' => $t['id'], 'name' => $t['name'], 'nameBn' => $t['nameBn'] ?? $t['name'], 'phone' => $t['phone'], 'email' => $t['email'] ?? '', 'role' => 'technician', 'avatar' => $t['avatar'] ?? '', 'area' => ($t['areasServed'][0] ?? 'Dhaka'), 'verificationStatus' => $t['verificationStatus'] ?? 'pending'];
            lr_session($user);
            lr_out(['success' => true, 'user' => $user]);
        }
        lr_fail('No technician account registered with this phone number. Please register as a technician first.', 401);
    }
    $u = lr_list('users', "WHERE role = 'customer' AND (phone = ? OR LOWER(email) = LOWER(?))", [$emailOrPhone, $emailOrPhone]);
    if ($u) { lr_session($u[0]); lr_out(['success' => true, 'user' => $u[0]]); }
    lr_fail('No customer account found with this phone number. Please register first.', 401);
}

if ($a === 'auth' && $b === 'register' && $method === 'POST') {
    $name = trim((string)($in['name'] ?? ''));
    $phone = trim((string)($in['phone'] ?? ''));
    if ($name === '' || $phone === '') lr_fail('Name and Phone are mandatory', 400);
    $role = $in['role'] ?? 'customer';
    $email = trim((string)($in['email'] ?? ''));
    $area = trim((string)($in['area'] ?? '')) ?: 'Dhanmondi';
    if ($role === 'technician') {
        if (lr_list('technicians', 'WHERE phone = ?', [$phone])) lr_fail('A technician account already exists with this phone number. Please sign in instead.', 409);
        $cat = $in['primaryCategory'] ?? 'ac';
        $tech = [
            'id' => lr_unique_id('technicians', 'tech-'), 'name' => $name, 'nameBn' => $name, 'phone' => $phone,
            'email' => $email ?: "$phone@localrepair.bd",
            'avatar' => 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
            'primaryCategory' => $cat,
            'specialties' => [$cat === 'ac' ? 'AC Servicing & Gas' : 'Electrical Repair'],
            'specialtiesBn' => [$cat === 'ac' ? 'এসি মেরামত ও গ্যাস' : 'ইলেকট্রিক্যাল মেরামত'],
            'experienceYears' => (int)($in['experienceYears'] ?? 0) ?: 3, 'nidVerified' => false, 'tradeCertified' => false,
            'rating' => 0, 'totalReviews' => 0, 'completedJobs' => 0, 'hourlyRate' => (int)($in['hourlyRate'] ?? 0) ?: 500,
            'areasServed' => [$area], 'areasServedBn' => [$area],
            'bio' => "Professional $cat technician in $area. Registered on LocalRepair.", 'bioBn' => 'দক্ষ টেকনিশিয়ান হিসেবে নিবন্ধিত।',
            'verificationStatus' => 'pending',
            'verificationDoc' => ['nidNumber' => ($in['nidNumber'] ?? '') ?: '1990269001827491', 'nidDocName' => 'NID_' . preg_replace('/\s+/', '_', $name) . '_Document.pdf', 'tradeCertName' => $in['tradeCertName'] ?? 'BMET / Trade Vocational Certificate', 'submittedAt' => date('Y-m-d')],
            'availability' => 'available', 'joinedDate' => date('Y-m-d'),
        ];
        lr_save('technicians', $tech, lr_next_front('technicians'));
        $user = ['id' => $tech['id'], 'name' => $name, 'phone' => $phone, 'role' => 'technician', 'avatar' => $tech['avatar'], 'area' => $area, 'verificationStatus' => 'pending'];
        lr_session($user);
        lr_out(['success' => true, 'user' => $user, 'technician' => $tech]);
    }
    if (lr_list('users', 'WHERE phone = ?', [$phone])) lr_fail('An account already exists with this phone number. Please sign in instead.', 409);
    $cust = [
        'id' => lr_unique_id('users', 'cust-'), 'name' => $name, 'nameBn' => $name, 'phone' => $phone,
        'email' => $email ?: "$phone@customer.bd", 'role' => 'customer', 'customerType' => $in['customerType'] ?? 'household',
        'area' => $area, 'address' => $in['address'] ?? '', 'createdAt' => date('Y-m-d'),
    ];
    lr_save('users', $cust, lr_next_front('users'));
    lr_session($cust);
    lr_out(['success' => true, 'user' => $cust]);
}

// ---------- profiles ----------
if ($a === 'users' && $c === 'profile' && $method === 'PATCH') {
    $old = lr_find('users', $b);
    $u = $old ? array_merge($old, $in) : array_merge(['id' => $b], $in);
    $u['id'] = $b;
    lr_save('users', $u, $old ? null : lr_next_front('users'));
    lr_out(['success' => true, 'user' => $u]);
}
if ($a === 'technicians' && $c === 'profile' && $method === 'PATCH') {
    $t = lr_find('technicians', $b);
    if (!$t) lr_out(['message' => 'Technician not found'], 404);
    $t = array_merge($t, $in); $t['id'] = $b;
    lr_save('technicians', $t);
    lr_out(['success' => true, 'technician' => $t]);
}
if ($a === 'technicians' && $c === 'verify' && $method === 'POST') {
    $t = lr_find('technicians', $b);
    if (!$t) lr_out(['message' => 'Technician not found'], 404);
    if (($in['action'] ?? '') === 'approve') { $t['verificationStatus'] = 'verified'; $t['nidVerified'] = true; $t['tradeCertified'] = true; }
    else { $t['verificationStatus'] = 'rejected'; }
    lr_save('technicians', $t);
    lr_out(['success' => true, 'technician' => $t]);
}
if ($a === 'technicians' && $b === '' && $method === 'GET') lr_out(lr_list('technicians'));
if ($a === 'services' && $method === 'GET') lr_out(lr_list('services'));

// ---------- bookings ----------
if ($a === 'bookings') {
    if ($b === '' && $method === 'GET') {
        $w = []; $p = [];
        if (!empty($_GET['customerId'])) { $w[] = 'customer_id = ?'; $p[] = $_GET['customerId']; }
        if (!empty($_GET['technicianId'])) { $w[] = 'technician_id = ?'; $p[] = $_GET['technicianId']; }
        lr_out(lr_list('bookings', $w ? 'WHERE ' . implode(' AND ', $w) : '', $p));
    }
    if ($b === '' && $method === 'POST') {
        $id = !empty($in['id']) ? (string)$in['id'] : 'LR-BK-' . date('Y') . '-' . random_int(100, 999);
        $old = lr_find('bookings', $id);
        $rec = $old ? array_merge($old, $in) : array_merge(['status' => 'confirmed', 'paymentStatus' => 'unpaid', 'createdAt' => lr_now(), 'hasReview' => false, 'platformFee' => 50], $in);
        $rec['id'] = $id;
        lr_save('bookings', $rec, $old ? null : lr_next_front('bookings'));
        lr_out(['success' => true, 'booking' => $rec]);
    }
    $bk = $b !== '' ? lr_find('bookings', $b) : null;
    if ($c === 'status' && $method === 'PATCH') {
        if (!$bk) lr_out(['message' => 'Booking not found'], 404);
        $bk['status'] = $in['status'] ?? $bk['status'];
        lr_save('bookings', $bk);
        lr_out(['success' => true, 'booking' => $bk]);
    }
    if ($c === 'pay' && $method === 'POST') {
        if (!$bk) lr_out(['message' => 'Booking not found'], 404);
        $pm = $in['paymentMethod'] ?? '';
        $bk['paymentStatus'] = $pm === 'cash' ? 'cash_on_delivery' : 'paid_online';
        $bk['paymentMethod'] = $pm;
        $bk['transactionId'] = ($in['transactionId'] ?? '') ?: 'TX-' . substr((string)round(microtime(true) * 1000), -6);
        $bk['paidAt'] = lr_now();
        if (in_array($bk['status'] ?? '', ['in_progress', 'technician_en_route', 'confirmed'], true)) $bk['status'] = 'completed';
        lr_save('bookings', $bk);
        lr_out(['success' => true, 'booking' => $bk]);
    }
}

// ---------- jobs and bids ----------
if ($a === 'jobs') {
    if ($b === '' && $method === 'GET') lr_out(lr_list('jobs'));
    if ($b === '' && $method === 'POST') {
        $id = !empty($in['id']) ? (string)$in['id'] : lr_unique_id('jobs', 'job-');
        $old = lr_find('jobs', $id);
        $rec = $old ? array_merge($old, $in) : array_merge(['status' => 'open', 'createdAt' => lr_now(), 'bids' => []], $in);
        $rec['id'] = $id;
        if (!isset($rec['bids']) || !is_array($rec['bids'])) $rec['bids'] = [];
        lr_save('jobs', $rec, $old ? null : lr_next_front('jobs'));
        lr_out(['success' => true, 'job' => $rec]);
    }
    $job = $b !== '' ? lr_find('jobs', $b) : null;
    if ($c === 'bid' && $method === 'POST') {
        if (!$job) lr_out(['message' => 'Job not found'], 404);
        foreach ($job['bids'] as $eb) {   // the website also sends the same bid when it saves, so never add it twice
            if (($eb['technicianId'] ?? '') === ($in['technicianId'] ?? null) && (int)($eb['proposedAmount'] ?? 0) === (int)($in['proposedAmount'] ?? 0) && ($eb['coverNote'] ?? '') === ($in['coverNote'] ?? '')) {
                lr_out(['success' => true, 'bid' => $eb, 'job' => $job]);
            }
        }
        $bid = array_merge($in, ['id' => !empty($in['id']) ? $in['id'] : 'bid-' . random_int(1000, 9999), 'jobId' => $job['id'], 'status' => 'pending', 'createdAt' => lr_now()]);
        $job['bids'][] = $bid;
        $job['status'] = 'in_bidding';
        lr_save('jobs', $job);
        lr_out(['success' => true, 'bid' => $bid, 'job' => $job]);
    }
    if ($c === 'accept-bid' && $method === 'POST') {
        if (!$job) lr_out(['message' => 'Job not found'], 404);
        $accepted = null;
        foreach ($job['bids'] as $i => $bd) {
            if (($bd['id'] ?? '') === ($in['bidId'] ?? '')) { $job['bids'][$i]['status'] = 'accepted'; $accepted = $job['bids'][$i]; }
            else $job['bids'][$i]['status'] = 'declined';
        }
        $job['status'] = 'assigned';
        $job['assignedTechnicianId'] = $accepted['technicianId'] ?? null;
        if ($accepted) {
            $tech = lr_find('technicians', $accepted['technicianId'] ?? '');
            $bk = [
                'id' => 'LR-BK-' . date('Y') . '-' . random_int(100, 999), 'customerId' => $job['customerId'] ?? '', 'customerName' => $job['customerName'] ?? '', 'customerPhone' => $job['customerPhone'] ?? '',
                'technicianId' => $accepted['technicianId'], 'technicianName' => $accepted['technicianName'] ?? '', 'technicianPhone' => $tech['phone'] ?? '01911223344', 'technicianAvatar' => $accepted['technicianAvatar'] ?? '',
                'serviceTitle' => $job['title'] ?? '', 'serviceTitleBn' => $job['title'] ?? '', 'category' => $job['category'] ?? '',
                'date' => ($job['preferredDate'] ?? '') ?: date('Y-m-d'), 'timeSlot' => ($job['preferredTimeSlot'] ?? '') ?: '2:00 PM - 4:00 PM',
                'area' => $job['area'] ?? '', 'address' => $job['address'] ?? '', 'notes' => 'Accepted Bid: ' . ($accepted['coverNote'] ?? ''),
                'estimatedMin' => (int)$accepted['proposedAmount'], 'estimatedMax' => (int)$accepted['proposedAmount'], 'finalAmount' => (int)$accepted['proposedAmount'], 'platformFee' => 50,
                'status' => 'confirmed', 'paymentStatus' => 'unpaid', 'createdAt' => lr_now(), 'hasReview' => false, 'customerReviewed' => false, 'technicianReviewed' => false,
            ];
            lr_save('bookings', $bk, lr_next_front('bookings'));
        }
        lr_save('jobs', $job);
        lr_out(['success' => true, 'job' => $job]);
    }
}

// ---------- reviews ----------
if ($a === 'reviews') {
    if ($b === '' && $method === 'GET') lr_out(lr_list('reviews'));
    if ($b === '' && $method === 'POST') {
        $rec = array_merge($in, ['id' => !empty($in['id']) ? (string)$in['id'] : 'rev-' . round(microtime(true) * 1000), 'date' => ($in['date'] ?? '') ?: 'Just now', 'verifiedBooking' => true]);
        $exists = lr_find('reviews', $rec['id']);
        lr_save('reviews', $rec, $exists ? null : lr_next_front('reviews'));
        $bk = lr_find('bookings', $in['bookingId'] ?? '');
        if ($bk) {   // mark the booking as reviewed (technician ratings are saved by the website itself)
            $bk['hasReview'] = true;
            if (($in['reviewerRole'] ?? '') === 'technician') $bk['technicianReviewed'] = true; else $bk['customerReviewed'] = true;
            lr_save('bookings', $bk);
        }
        lr_out(['success' => true, 'review' => $rec]);
    }
    if ($b !== '' && $method === 'DELETE') {
        lr_pdo()->prepare('DELETE FROM reviews WHERE id = ?')->execute([$b]);
        lr_out(['success' => true]);
    }
}

lr_out(['success' => false, 'message' => 'Unknown API route: ' . $method . ' /' . $route], 404);
