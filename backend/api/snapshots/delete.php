<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') error_response('Method not allowed', 405);

$body = get_json_body();
require_fields($body, ['id']);

$stmt = $db->prepare('SELECT file_path FROM snapshots WHERE id = ? AND user_id = ?');
$stmt->execute([$body['id'], $user_id]);
$snapshot = $stmt->fetch();
if (!$snapshot) error_response('Snapshot not found', 404);

// Delete file
$filepath = __DIR__ . '/../../' . $snapshot['file_path'];
if (file_exists($filepath)) unlink($filepath);

$stmt = $db->prepare('DELETE FROM snapshots WHERE id = ?');
$stmt->execute([$body['id']]);

json_response(['message' => 'Snapshot deleted']);
