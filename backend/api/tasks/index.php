<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $today = date('Y-m-d');
    $include_today = isset($_GET['today']);

    if ($include_today) {
        $stmt = $db->prepare('
            SELECT t.*,
                   CASE WHEN tl.id IS NOT NULL THEN 1 ELSE 0 END as completed
            FROM tasks t
            LEFT JOIN task_logs tl ON t.id = tl.task_id AND tl.completed_date = ?
            WHERE t.user_id = ? AND t.is_active = 1
            ORDER BY t.created_at DESC
        ');
        $stmt->execute([$today, $user_id]);
    } else {
        $stmt = $db->prepare('SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC');
        $stmt->execute([$user_id]);
    }

    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['name']);

    $stmt = $db->prepare('INSERT INTO tasks (user_id, name, description, frequency) VALUES (?, ?, ?, ?)');
    $stmt->execute([
        $user_id,
        trim($body['name']),
        $body['description'] ?? null,
        $body['frequency'] ?? 'daily'
    ]);

    json_response(['message' => 'Task created', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
