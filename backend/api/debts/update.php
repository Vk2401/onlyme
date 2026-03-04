<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    error_response('Method not allowed', 405);
}

$body = get_json_body();
require_fields($body, ['id']);

$stmt = $db->prepare('SELECT id FROM debts WHERE id = ? AND user_id = ?');
$stmt->execute([$body['id'], $user_id]);
if (!$stmt->fetch()) error_response('Debt not found', 404);

$updates = [];
$params = [];
if (isset($body['person_name'])) { $updates[] = 'person_name = ?'; $params[] = trim($body['person_name']); }
if (isset($body['amount'])) { $updates[] = 'amount = ?'; $params[] = (float)$body['amount']; }
if (isset($body['type'])) { $updates[] = 'type = ?'; $params[] = $body['type']; }
if (isset($body['description'])) { $updates[] = 'description = ?'; $params[] = $body['description']; }
if (isset($body['is_settled'])) { $updates[] = 'is_settled = ?'; $params[] = (int)$body['is_settled']; }

if (empty($updates)) error_response('No fields to update');

$params[] = $body['id'];
$stmt = $db->prepare('UPDATE debts SET ' . implode(', ', $updates) . ' WHERE id = ?');
$stmt->execute($params);

json_response(['message' => 'Debt updated']);
