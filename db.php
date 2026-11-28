<?php
/*
 * LocalRepair - MySQL connection and data helpers (XAMPP / phpMyAdmin)
 * ---------------------------------------------------------------
 * Default XAMPP values are used below. Change them only if your MySQL
 * settings are different (for example if you set a password for root).
 * Every record the website creates is saved in the MySQL database named
 * "localrepair" and can be seen in phpMyAdmin.
 */
define('DB_HOST', '127.0.0.1');
define('DB_PORT', '3306');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'localrepair');

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Content-Type: application/json; charset=UTF-8');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(200); exit; }

function lr_out($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PARTIAL_OUTPUT_ON_ERROR);
    exit;
}
function lr_fail($message, $code = 400) { lr_out(['success' => false, 'message' => $message], $code); }
function lr_input() {
    $d = json_decode(file_get_contents('php://input'), true);
    return is_array($d) ? $d : [];
}
function lr_pdo() {
    static $pdo = null;
    if ($pdo) return $pdo;
    try {
        $pdo = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (Throwable $e) {
        lr_fail("Cannot connect to the MySQL database '" . DB_NAME . "'. In XAMPP start Apache and MySQL, then import localrepair.sql in phpMyAdmin.", 503);
    }
    return $pdo;
}

/*
 * Each table keeps readable columns (so the data is easy to see in phpMyAdmin)
 * plus a "data" column with the complete record. [column, json key, type]
 * types: s = text, i = integer, f = decimal, b = yes/no, list = comma list
 */
const LR_MAP = [
    'users' => [['name','name','s'],['email','email','s'],['phone','phone','s'],['role','role','s'],['customer_type','customerType','s'],['area','area','s'],['address','address','s']],
    'technicians' => [['name','name','s'],['phone','phone','s'],['email','email','s'],['primary_category','primaryCategory','s'],['experience_years','experienceYears','i'],['nid_verified','nidVerified','b'],['trade_certified','tradeCertified','b'],['rating','rating','f'],['total_reviews','totalReviews','i'],['completed_jobs','completedJobs','i'],['hourly_rate','hourlyRate','i'],['areas_served','areasServed','list'],['verification_status','verificationStatus','s'],['availability','availability','s']],
    'services' => [['category','category','s'],['title','title','s'],['min_price','minPrice','i'],['max_price','maxPrice','i'],['unit','unit','s'],['turnaround_time','turnaroundTime','s'],['popular','popular','b'],['description','description','s']],
    'bookings' => [['customer_id','customerId','s'],['customer_name','customerName','s'],['customer_phone','customerPhone','s'],['technician_id','technicianId','s'],['technician_name','technicianName','s'],['technician_phone','technicianPhone','s'],['service_title','serviceTitle','s'],['category','category','s'],['booking_date','date','s'],['time_slot','timeSlot','s'],['area','area','s'],['address','address','s'],['estimated_min','estimatedMin','i'],['estimated_max','estimatedMax','i'],['final_amount','finalAmount','i'],['platform_fee','platformFee','i'],['status','status','s'],['payment_status','paymentStatus','s'],['payment_method','paymentMethod','s'],['transaction_id','transactionId','s'],['paid_at','paidAt','s'],['has_review','hasReview','b'],['created_at','createdAt','s']],
    'jobs' => [['customer_id','customerId','s'],['customer_name','customerName','s'],['customer_phone','customerPhone','s'],['title','title','s'],['category','category','s'],['description','description','s'],['area','area','s'],['address','address','s'],['urgency','urgency','s'],['budget_min','budgetMin','i'],['budget_max','budgetMax','i'],['preferred_date','preferredDate','s'],['preferred_time_slot','preferredTimeSlot','s'],['status','status','s'],['assigned_technician_id','assignedTechnicianId','s'],['created_at','createdAt','s']],
    'job_bids' => [['job_id','jobId','s'],['technician_id','technicianId','s'],['technician_name','technicianName','s'],['technician_rating','technicianRating','f'],['proposed_amount','proposedAmount','i'],['estimated_hours','estimatedHours','f'],['cover_note','coverNote','s'],['status','status','s'],['created_at','createdAt','s']],
    'reviews' => [['booking_id','bookingId','s'],['reviewer_role','reviewerRole','s'],['reviewer_name','reviewerName','s'],['target_id','targetId','s'],['target_name','targetName','s'],['target_role','targetRole','s'],['customer_area','customerArea','s'],['rating','rating','i'],['punctuality_rating','punctualityRating','i'],['skill_rating','skillRating','i'],['behavior_rating','behaviorRating','i'],['comment','comment','s'],['service_title','serviceTitle','s'],['review_date','date','s'],['verified_booking','verifiedBooking','b']],
    'notifications' => [['target_user_id','targetUserId','s'],['title','title','s'],['message','message','s'],['type','type','s'],['related_id','relatedId','s'],['is_read','read','b'],['created_at','createdAt','s']],
];
const LR_SYNC_TABLES = ['technicians', 'bookings', 'jobs', 'reviews', 'notifications'];

function lr_fwd($val, $type) {
    if ($val === null) return null;
    switch ($type) {
        case 'i': return (int)$val;
        case 'f': return (float)$val;
        case 'b': return $val ? 1 : 0;
        case 'list': return is_array($val) ? implode(', ', $val) : (string)$val;
        default: return is_scalar($val) ? (string)$val : json_encode($val, JSON_UNESCAPED_UNICODE);
    }
}

// If a column was edited directly in phpMyAdmin, that edit wins over the stored copy.
function lr_overlay($table, array $rec, array $row) {
    foreach (LR_MAP[$table] as $m) {
        list($col, $key, $type) = $m;
        if (!array_key_exists($col, $row) || $row[$col] === null) continue;
        $a = (string)$row[$col];
        $j = lr_fwd($rec[$key] ?? null, $type);
        $b = $j === null ? null : (string)$j;
        if ($a === $b) continue;
        if ($type === 'f' && $b !== null && abs((float)$a - (float)$b) < 0.0051) continue;
        if ($type === 'f') $rec[$key] = (float)$a;
        elseif ($type === 'i') $rec[$key] = (int)$a;
        elseif ($type === 'b') $rec[$key] = (bool)(int)$a;
        elseif ($type === 'list') $rec[$key] = $a === '' ? [] : explode(', ', $a);
        else $rec[$key] = $a;
    }
    return $rec;
}

function lr_next_front($table) {
    $v = lr_pdo()->query("SELECT COALESCE(MIN(sort_order), 0) - 1 AS n FROM `$table`")->fetch();
    return (int)$v['n'];
}

function lr_save($table, array $rec, $sort = null) {
    $pdo = lr_pdo();
    if (empty($rec['id'])) lr_fail('A record id is required.', 400);
    $data = $rec;
    if ($table === 'jobs') unset($data['bids']);
    $cols = ['id' => (string)$rec['id']];
    foreach (LR_MAP[$table] as $m) $cols[$m[0]] = lr_fwd($rec[$m[1]] ?? null, $m[2]);
    $cols['data'] = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($sort !== null) $cols['sort_order'] = (int)$sort;
    $names = array_keys($cols);
    $ph = array_map(function ($n) { return ':' . $n; }, $names);
    $upd = array_map(function ($n) { return "`$n`=VALUES(`$n`)"; }, array_values(array_diff($names, ['id'])));
    $sql = "INSERT INTO `$table` (`" . implode('`,`', $names) . "`) VALUES (" . implode(',', $ph) . ") ON DUPLICATE KEY UPDATE " . implode(',', $upd);
    $pdo->prepare($sql)->execute($cols);
    if ($table === 'jobs' && array_key_exists('bids', $rec)) lr_save_bids((string)$rec['id'], is_array($rec['bids']) ? $rec['bids'] : []);
}

function lr_save_bids($jobId, array $bids) {
    $pdo = lr_pdo();
    $pdo->prepare('DELETE FROM job_bids WHERE job_id = ?')->execute([$jobId]);
    $pos = 0;
    foreach ($bids as $bid) {
        if (!is_array($bid)) continue;
        if (empty($bid['id'])) $bid['id'] = 'bid-' . random_int(1000, 9999);
        $bid['jobId'] = $jobId;
        $cols = ['id' => (string)$bid['id']];
        foreach (LR_MAP['job_bids'] as $m) $cols[$m[0]] = lr_fwd($bid[$m[1]] ?? null, $m[2]);
        $cols['position'] = $pos++;
        $cols['data'] = json_encode($bid, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $names = array_keys($cols);
        $sql = "INSERT INTO job_bids (`" . implode('`,`', $names) . "`) VALUES (" . implode(',', array_map(function ($n) { return ':' . $n; }, $names)) . ") ON DUPLICATE KEY UPDATE " . implode(',', array_map(function ($n) { return "`$n`=VALUES(`$n`)"; }, array_values(array_diff($names, ['id']))));
        $pdo->prepare($sql)->execute($cols);
    }
}

function lr_list($table, $where = '', array $params = []) {
    $st = lr_pdo()->prepare("SELECT * FROM `$table` $where ORDER BY sort_order ASC, updated_at DESC, id ASC");
    $st->execute($params);
    $out = [];
    foreach ($st->fetchAll() as $row) {
        $rec = json_decode((string)$row['data'], true);
        if (!is_array($rec)) $rec = [];
        $rec['id'] = $row['id'];
        $out[] = lr_overlay($table, $rec, $row);
    }
    if ($table === 'jobs' && $out) {
        $ids = array_column($out, 'id');
        $in = implode(',', array_fill(0, count($ids), '?'));
        $st = lr_pdo()->prepare("SELECT * FROM job_bids WHERE job_id IN ($in) ORDER BY position ASC");
        $st->execute($ids);
        $by = [];
        foreach ($st->fetchAll() as $row) {
            $b = json_decode((string)$row['data'], true);
            if (!is_array($b)) $b = [];
            $b['id'] = $row['id'];
            $by[$row['job_id']][] = lr_overlay('job_bids', $b, $row);
        }
        foreach ($out as $i => $j) $out[$i]['bids'] = $by[$j['id']] ?? [];
    }
    return $out;
}
function lr_find($table, $id) {
    $r = lr_list($table, 'WHERE id = ?', [(string)$id]);
    return $r ? $r[0] : null;
}
function lr_unique_id($table, $prefix) {
    for ($i = 0; $i < 30; $i++) {
        $id = $prefix . substr((string)round(microtime(true) * 1000), -4);
        if ($i > 5) $id = $prefix . random_int(10000, 99999);
        if (!lr_find($table, $id)) return $id;
    }
    return $prefix . uniqid();
}
function lr_now() { return date('Y-m-d H:i'); }
