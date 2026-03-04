<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $plan_id = $_GET['plan_id'] ?? null;
    $limit = $_GET['limit'] ?? 30;

    if ($plan_id) {
        $stmt = $db->prepare('SELECT gl.*, gd.name as day_name, ge.name as exercise_name FROM gym_logs gl LEFT JOIN gym_days gd ON gl.day_id = gd.id LEFT JOIN gym_exercises ge ON gl.exercise_id = ge.id WHERE gl.user_id = ? AND gl.plan_id = ? ORDER BY gl.logged_at DESC LIMIT ?');
        $stmt->execute([$user_id, $plan_id, (int)$limit]);
    } else {
        $stmt = $db->prepare('SELECT gl.*, gd.name as day_name, gp.name as plan_name FROM gym_logs gl LEFT JOIN gym_days gd ON gl.day_id = gd.id LEFT JOIN gym_plans gp ON gl.plan_id = gp.id WHERE gl.user_id = ? ORDER BY gl.logged_at DESC LIMIT ?');
        $stmt->execute([$user_id, (int)$limit]);
    }
    json_response(['data' => $stmt->fetchAll()]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['plan_id', 'day_id']);

    $stmt = $db->prepare('INSERT INTO gym_logs (user_id, plan_id, day_id, exercise_id, sets_completed, reps_completed, weight_used, logged_at, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $user_id, $body['plan_id'], $body['day_id'],
        $body['exercise_id'] ?? null, $body['sets_completed'] ?? null,
        $body['reps_completed'] ?? null, $body['weight_used'] ?? null,
        $body['logged_at'] ?? date('Y-m-d'), $body['notes'] ?? null
    ]);
    json_response(['message' => 'Workout logged', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
