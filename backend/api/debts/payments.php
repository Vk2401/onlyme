<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $debt_id = $_GET['debt_id'] ?? null;
    if (!$debt_id) error_response('debt_id required');

    // Verify ownership
    $stmt = $db->prepare('SELECT id FROM debts WHERE id = ? AND user_id = ?');
    $stmt->execute([$debt_id, $user_id]);
    if (!$stmt->fetch()) error_response('Debt not found', 404);

    $stmt = $db->prepare('SELECT * FROM debt_payments WHERE debt_id = ? ORDER BY paid_at DESC');
    $stmt->execute([$debt_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['debt_id', 'amount']);

    // Verify ownership
    $stmt = $db->prepare('SELECT id, amount FROM debts WHERE id = ? AND user_id = ?');
    $stmt->execute([$body['debt_id'], $user_id]);
    $debt = $stmt->fetch();
    if (!$debt) error_response('Debt not found', 404);

    $stmt = $db->prepare('INSERT INTO debt_payments (debt_id, amount, note, paid_at) VALUES (?, ?, ?, ?)');
    $stmt->execute([
        $body['debt_id'],
        (float)$body['amount'],
        $body['note'] ?? null,
        $body['paid_at'] ?? date('Y-m-d')
    ]);

    // Check if fully paid and auto-settle
    $stmt = $db->prepare('SELECT COALESCE(SUM(amount), 0) as total_paid FROM debt_payments WHERE debt_id = ?');
    $stmt->execute([$body['debt_id']]);
    $paid = $stmt->fetch();
    if ($paid['total_paid'] >= $debt['amount']) {
        $stmt = $db->prepare('UPDATE debts SET is_settled = 1 WHERE id = ?');
        $stmt->execute([$body['debt_id']]);
    }

    json_response(['message' => 'Payment added', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
