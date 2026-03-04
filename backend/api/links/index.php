<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['category']) && $_GET['category']) {
        $stmt = $db->prepare('SELECT * FROM links WHERE user_id = ? AND category = ? ORDER BY created_at DESC');
        $stmt->execute([$user_id, $_GET['category']]);
    } else {
        $stmt = $db->prepare('SELECT * FROM links WHERE user_id = ? ORDER BY created_at DESC');
        $stmt->execute([$user_id]);
    }
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['title', 'url']);

    $stmt = $db->prepare('INSERT INTO links (user_id, title, url, category, description) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$user_id, trim($body['title']), trim($body['url']), $body['category'] ?? null, $body['description'] ?? null]);
    json_response(['message' => 'Link saved', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
