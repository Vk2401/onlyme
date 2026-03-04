<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

function verifyPlan($db, $plan_id, $user_id) {
    $stmt = $db->prepare('SELECT id FROM gym_plans WHERE id = ? AND user_id = ?');
    $stmt->execute([$plan_id, $user_id]);
    if (!$stmt->fetch()) error_response('Plan not found', 404);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $plan_id = $_GET['plan_id'] ?? null;
    if (!$plan_id) error_response('plan_id required');
    verifyPlan($db, $plan_id, $user_id);
    $stmt = $db->prepare('SELECT * FROM gym_days WHERE plan_id = ? ORDER BY day_number ASC');
    $stmt->execute([$plan_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['plan_id', 'name', 'day_number']);
    verifyPlan($db, $body['plan_id'], $user_id);
    $stmt = $db->prepare('INSERT INTO gym_days (plan_id, name, day_number, is_rest_day) VALUES (?, ?, ?, ?)');
    $stmt->execute([$body['plan_id'], trim($body['name']), (int)$body['day_number'], (int)($body['is_rest_day'] ?? 0)]);
    json_response(['message' => 'Day added', 'id' => (int)$db->lastInsertId()], 201);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $body = get_json_body();
    require_fields($body, ['id']);
    $updates = [];
    $params = [];
    if (isset($body['name'])) { $updates[] = 'name = ?'; $params[] = trim($body['name']); }
    if (isset($body['day_number'])) { $updates[] = 'day_number = ?'; $params[] = (int)$body['day_number']; }
    if (isset($body['is_rest_day'])) { $updates[] = 'is_rest_day = ?'; $params[] = (int)$body['is_rest_day']; }
    if (empty($updates)) error_response('No fields to update');
    $params[] = $body['id'];
    $stmt = $db->prepare('UPDATE gym_days SET ' . implode(', ', $updates) . ' WHERE id = ?');
    $stmt->execute($params);
    json_response(['message' => 'Day updated']);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $body = get_json_body();
    require_fields($body, ['id']);
    $stmt = $db->prepare('DELETE FROM gym_days WHERE id = ?');
    $stmt->execute([$body['id']]);
    json_response(['message' => 'Day deleted']);
}

error_response('Method not allowed', 405);
