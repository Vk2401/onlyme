<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') error_response('Method not allowed', 405);

$body = get_json_body();
require_fields($body, ['id']);

$stmt = $db->prepare('DELETE FROM passwords WHERE id = ? AND user_id = ?');
$stmt->execute([$body['id'], $user_id]);
if ($stmt->rowCount() === 0) error_response('Password not found', 404);

json_response(['message' => 'Password deleted']);
