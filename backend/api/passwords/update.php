<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../utils/encryption.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') error_response('Method not allowed', 405);

$body = get_json_body();
require_fields($body, ['id']);

$stmt = $db->prepare('SELECT id FROM passwords WHERE id = ? AND user_id = ?');
$stmt->execute([$body['id'], $user_id]);
if (!$stmt->fetch()) error_response('Password not found', 404);

$updates = [];
$params = [];
if (isset($body['site_name'])) { $updates[] = 'site_name = ?'; $params[] = trim($body['site_name']); }
if (isset($body['username'])) { $updates[] = 'username = ?'; $params[] = $body['username']; }
if (isset($body['password'])) { $updates[] = 'encrypted_password = ?'; $params[] = encrypt_value($body['password']); }
if (isset($body['url'])) { $updates[] = 'url = ?'; $params[] = $body['url']; }
if (isset($body['notes'])) { $updates[] = 'notes = ?'; $params[] = $body['notes']; }

if (empty($updates)) error_response('No fields to update');

$params[] = $body['id'];
$stmt = $db->prepare('UPDATE passwords SET ' . implode(', ', $updates) . ' WHERE id = ?');
$stmt->execute($params);

json_response(['message' => 'Password updated']);
