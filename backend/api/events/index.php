<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (isset($_GET['upcoming'])) {
        $stmt = $db->prepare('SELECT * FROM events WHERE user_id = ? AND event_date >= CURDATE() ORDER BY event_date ASC');
    } else {
        $stmt = $db->prepare('SELECT * FROM events WHERE user_id = ? ORDER BY event_date DESC');
    }
    $stmt->execute([$user_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['name', 'event_date']);

    $stmt = $db->prepare('INSERT INTO events (user_id, name, description, event_date, location) VALUES (?, ?, ?, ?, ?)');
    $stmt->execute([$user_id, trim($body['name']), $body['description'] ?? null, $body['event_date'], $body['location'] ?? null]);

    json_response(['message' => 'Event created', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
