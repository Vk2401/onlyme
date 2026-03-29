<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('SELECT id, name, email, language, currency, created_at FROM users WHERE id = ?');
    $stmt->execute([$user_id]);
    $user = $stmt->fetch();
    if (!$user) error_response('User not found', 404);
    json_response(['data' => $user]);
}

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $body = get_json_body();
    $updates = [];
    $params = [];

    if (isset($body['name'])) { $updates[] = 'name = ?'; $params[] = trim($body['name']); }
    if (isset($body['language'])) { $updates[] = 'language = ?'; $params[] = $body['language']; }
    if (isset($body['currency'])) { $updates[] = 'currency = ?'; $params[] = $body['currency']; }

    if (empty($updates)) error_response('No fields to update');

    $params[] = $user_id;
    $stmt = $db->prepare('UPDATE users SET ' . implode(', ', $updates) . ' WHERE id = ?');
    $stmt->execute($params);

    json_response(['message' => 'Profile updated']);
}

error_response('Method not allowed', 405);
