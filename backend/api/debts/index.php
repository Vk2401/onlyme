<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('
        SELECT d.*,
               COALESCE(SUM(dp.amount), 0) as total_paid,
               d.amount - COALESCE(SUM(dp.amount), 0) as remaining
        FROM debts d
        LEFT JOIN debt_payments dp ON d.id = dp.debt_id
        WHERE d.user_id = ?
        GROUP BY d.id
        ORDER BY d.is_settled ASC, d.created_at DESC
    ');
    $stmt->execute([$user_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['person_name', 'amount', 'type']);

    if (!in_array($body['type'], ['Owe', 'Owed'])) {
        error_response('Type must be Owe or Owed');
    }

    $stmt = $db->prepare('INSERT INTO debts (user_id, person_name, amount, type, description) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([
        $user_id,
        trim($body['person_name']),
        (float)$body['amount'],
        $body['type'],
        $body['description'] ?? null
    ]);

    json_response(['message' => 'Debt created', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
