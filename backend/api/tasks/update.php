<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    error_response('Method not allowed', 405);
}

$body = get_json_body();
require_fields($body, ['id']);

// Verify ownership
$stmt = $db->prepare('SELECT id FROM tasks WHERE id = ? AND user_id = ?');
$stmt->execute([$body['id'], $user_id]);
if (!$stmt->fetch()) error_response('Task not found', 404);

$updates = [];
$params = [];
if (isset($body['name'])) { $updates[] = 'name = ?'; $params[] = trim($body['name']); }
if (isset($body['description'])) { $updates[] = 'description = ?'; $params[] = $body['description']; }
if (isset($body['frequency'])) { $updates[] = 'frequency = ?'; $params[] = $body['frequency']; }
if (isset($body['is_active'])) { $updates[] = 'is_active = ?'; $params[] = (int)$body['is_active']; }

if (empty($updates)) error_response('No fields to update');

$params[] = $body['id'];
$stmt = $db->prepare('UPDATE tasks SET ' . implode(', ', $updates) . ' WHERE id = ?');
$stmt->execute($params);

json_response(['message' => 'Task updated']);
