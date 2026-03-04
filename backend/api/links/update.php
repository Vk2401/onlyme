<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') error_response('Method not allowed', 405);

$body = get_json_body();
require_fields($body, ['id']);

$stmt = $db->prepare('SELECT id FROM links WHERE id = ? AND user_id = ?');
$stmt->execute([$body['id'], $user_id]);
if (!$stmt->fetch()) error_response('Link not found', 404);

$updates = [];
$params = [];
if (isset($body['title'])) { $updates[] = 'title = ?'; $params[] = trim($body['title']); }
if (isset($body['url'])) { $updates[] = 'url = ?'; $params[] = trim($body['url']); }
if (isset($body['category'])) { $updates[] = 'category = ?'; $params[] = $body['category']; }
if (isset($body['description'])) { $updates[] = 'description = ?'; $params[] = $body['description']; }

if (empty($updates)) error_response('No fields to update');

$params[] = $body['id'];
$stmt = $db->prepare('UPDATE links SET ' . implode(', ', $updates) . ' WHERE id = ?');
$stmt->execute($params);

json_response(['message' => 'Link updated']);
