<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

// Helper to verify event ownership
function verifyEvent($db, $event_id, $user_id) {
    $stmt = $db->prepare('SELECT id FROM events WHERE id = ? AND user_id = ?');
    $stmt->execute([$event_id, $user_id]);
    if (!$stmt->fetch()) error_response('Event not found', 404);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $event_id = $_GET['event_id'] ?? null;
    if (!$event_id) error_response('event_id required');
    verifyEvent($db, $event_id, $user_id);

    $stmt = $db->prepare('SELECT * FROM event_items WHERE event_id = ? ORDER BY sort_order ASC, id ASC');
    $stmt->execute([$event_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['event_id', 'name']);
    verifyEvent($db, $body['event_id'], $user_id);

    $stmt = $db->prepare('INSERT INTO event_items (event_id, name, sort_order) VALUES (?, ?, ?)');
    $stmt->execute([$body['event_id'], trim($body['name']), $body['sort_order'] ?? 0]);
    json_response(['message' => 'Item added', 'id' => (int)$db->lastInsertId()], 201);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $body = get_json_body();
    require_fields($body, ['id']);

    $updates = [];
    $params = [];
    if (isset($body['name'])) { $updates[] = 'name = ?'; $params[] = trim($body['name']); }
    if (isset($body['is_checked'])) { $updates[] = 'is_checked = ?'; $params[] = (int)$body['is_checked']; }
    if (isset($body['sort_order'])) { $updates[] = 'sort_order = ?'; $params[] = (int)$body['sort_order']; }

    if (empty($updates)) error_response('No fields to update');
    $params[] = $body['id'];
    $stmt = $db->prepare('UPDATE event_items SET ' . implode(', ', $updates) . ' WHERE id = ?');
    $stmt->execute($params);
    json_response(['message' => 'Item updated']);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $body = get_json_body();
    require_fields($body, ['id']);
    $stmt = $db->prepare('DELETE FROM event_items WHERE id = ?');
    $stmt->execute([$body['id']]);
    json_response(['message' => 'Item deleted']);
}

error_response('Method not allowed', 405);
