<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('SELECT * FROM health_measurements WHERE user_id = ? ORDER BY measured_at DESC');
    $stmt->execute([$user_id]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    $stmt = $db->prepare('INSERT INTO health_measurements (user_id, body_weight, height, chest, waist, hips, biceps, notes, measured_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $user_id,
        $body['body_weight'] ?? null, $body['height'] ?? null,
        $body['chest'] ?? null, $body['waist'] ?? null,
        $body['hips'] ?? null, $body['biceps'] ?? null,
        $body['notes'] ?? null, $body['measured_at'] ?? date('Y-m-d')
    ]);
    json_response(['message' => 'Measurement saved', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
