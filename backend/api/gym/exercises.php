<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $day_id = $_GET['day_id'] ?? null;
    if (!$day_id) error_response('day_id required');
    $stmt = $db->prepare('SELECT * FROM gym_exercises WHERE day_id = ? ORDER BY sort_order ASC, id ASC');
    $stmt->execute([$day_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['day_id', 'name']);
    $stmt = $db->prepare('INSERT INTO gym_exercises (day_id, name, sets, reps, weight, tutorial_link, sort_order, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $body['day_id'], trim($body['name']),
        $body['sets'] ?? 3, $body['reps'] ?? '10', $body['weight'] ?? null,
        $body['tutorial_link'] ?? null, $body['sort_order'] ?? 0, $body['notes'] ?? null
    ]);
    json_response(['message' => 'Exercise added', 'id' => (int)$db->lastInsertId()], 201);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $body = get_json_body();
    require_fields($body, ['id']);
    $updates = [];
    $params = [];
    if (isset($body['name'])) { $updates[] = 'name = ?'; $params[] = trim($body['name']); }
    if (isset($body['sets'])) { $updates[] = 'sets = ?'; $params[] = (int)$body['sets']; }
    if (isset($body['reps'])) { $updates[] = 'reps = ?'; $params[] = $body['reps']; }
    if (isset($body['weight'])) { $updates[] = 'weight = ?'; $params[] = $body['weight']; }
    if (isset($body['tutorial_link'])) { $updates[] = 'tutorial_link = ?'; $params[] = $body['tutorial_link']; }
    if (isset($body['sort_order'])) { $updates[] = 'sort_order = ?'; $params[] = (int)$body['sort_order']; }
    if (isset($body['notes'])) { $updates[] = 'notes = ?'; $params[] = $body['notes']; }
    if (empty($updates)) error_response('No fields to update');
    $params[] = $body['id'];
    $stmt = $db->prepare('UPDATE gym_exercises SET ' . implode(', ', $updates) . ' WHERE id = ?');
    $stmt->execute($params);
    json_response(['message' => 'Exercise updated']);
}

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $body = get_json_body();
    require_fields($body, ['id']);
    $stmt = $db->prepare('DELETE FROM gym_exercises WHERE id = ?');
    $stmt->execute([$body['id']]);
    json_response(['message' => 'Exercise deleted']);
}

error_response('Method not allowed', 405);
