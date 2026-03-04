<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') error_response('Method not allowed', 405);

if (isset($_GET['category']) && $_GET['category']) {
    $stmt = $db->prepare('SELECT * FROM snapshots WHERE user_id = ? AND category = ? ORDER BY created_at DESC');
    $stmt->execute([$user_id, $_GET['category']]);
} else {
    $stmt = $db->prepare('SELECT * FROM snapshots WHERE user_id = ? ORDER BY created_at DESC');
    $stmt->execute([$user_id]);
}

json_response(['data' => $stmt->fetchAll()]);
