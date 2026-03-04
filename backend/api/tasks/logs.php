<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $date = $_GET['date'] ?? date('Y-m-d');
    $stmt = $db->prepare('
        SELECT tl.*, t.name as task_name
        FROM task_logs tl
        JOIN tasks t ON tl.task_id = t.id
        WHERE tl.user_id = ? AND tl.completed_date = ?
    ');
    $stmt->execute([$user_id, $date]);
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['task_id']);

    $date = $body['date'] ?? date('Y-m-d');

    // Verify task ownership
    $stmt = $db->prepare('SELECT id FROM tasks WHERE id = ? AND user_id = ?');
    $stmt->execute([$body['task_id'], $user_id]);
    if (!$stmt->fetch()) error_response('Task not found', 404);

    // Toggle: if already logged, remove it
    $stmt = $db->prepare('SELECT id FROM task_logs WHERE task_id = ? AND completed_date = ?');
    $stmt->execute([$body['task_id'], $date]);

    if ($stmt->fetch()) {
        $stmt = $db->prepare('DELETE FROM task_logs WHERE task_id = ? AND completed_date = ?');
        $stmt->execute([$body['task_id'], $date]);
        json_response(['message' => 'Task unmarked', 'completed' => false]);
    } else {
        $stmt = $db->prepare('INSERT INTO task_logs (task_id, user_id, completed_date) VALUES (?, ?, ?)');
        $stmt->execute([$body['task_id'], $user_id, $date]);
        json_response(['message' => 'Task completed', 'completed' => true], 201);
    }
}

error_response('Method not allowed', 405);
