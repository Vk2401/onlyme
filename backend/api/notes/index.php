<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('SELECT * FROM notes WHERE user_id = ? ORDER BY is_pinned DESC, updated_at DESC');
    $stmt->execute([$user_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['title']);

    $stmt = $db->prepare('INSERT INTO notes (user_id, title, content, color) VALUES (?, ?, ?, ?)');
    $stmt->execute([$user_id, trim($body['title']), $body['content'] ?? '', $body['color'] ?? '#ffffff']);
    json_response(['message' => 'Note created', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
