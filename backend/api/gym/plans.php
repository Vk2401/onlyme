<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('SELECT * FROM gym_plans WHERE user_id = ? ORDER BY created_at DESC');
    $stmt->execute([$user_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['name']);
    $stmt = $db->prepare('INSERT INTO gym_plans (user_id, name, description) VALUES (?, ?, ?)');
    $stmt->execute([$user_id, trim($body['name']), $body['description'] ?? null]);
    json_response(['message' => 'Plan created', 'id' => (int)$db->lastInsertId()], 201);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $body = get_json_body();
    require_fields($body, ['id']);
    $stmt = $db->prepare('SELECT id FROM gym_plans WHERE id = ? AND user_id = ?');
    $stmt->execute([$body['id'], $user_id]);
    if (!$stmt->fetch()) error_response('Plan not found', 404);

    $updates = [];
    $params = [];
    if (isset($body['name'])) { $updates[] = 'name = ?'; $params[] = trim($body['name']); }
    if (isset($body['description'])) { $updates[] = 'description = ?'; $params[] = $body['description']; }
    if (isset($body['is_active'])) { $updates[] = 'is_active = ?'; $params[] = (int)$body['is_active']; }
    if (empty($updates)) error_response('No fields to update');
    $params[] = $body['id'];
    $stmt = $db->prepare('UPDATE gym_plans SET ' . implode(', ', $updates) . ' WHERE id = ?');
    $stmt->execute($params);
    json_response(['message' => 'Plan updated']);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $body = get_json_body();
    require_fields($body, ['id']);
    $stmt = $db->prepare('DELETE FROM gym_plans WHERE id = ? AND user_id = ?');
    $stmt->execute([$body['id'], $user_id]);
    if ($stmt->rowCount() === 0) error_response('Plan not found', 404);
    json_response(['message' => 'Plan deleted']);
}

error_response('Method not allowed', 405);
