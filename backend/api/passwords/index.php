<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';
require_once __DIR__ . '/../../utils/encryption.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('SELECT * FROM passwords WHERE user_id = ? ORDER BY site_name ASC');
    $stmt->execute([$user_id]);
    $passwords = $stmt->fetchAll();

    foreach ($passwords as &$p) {
        $p['password'] = decrypt_value($p['encrypted_password']);
        unset($p['encrypted_password']);
    }

    json_response(['data' => $passwords]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = get_json_body();
    require_fields($body, ['site_name', 'password']);

    $encrypted = encrypt_value($body['password']);
    $stmt = $db->prepare('INSERT INTO passwords (user_id, site_name, username, encrypted_password, url, notes) VALUES (?, ?, ?, ?, ?, ?)');
    $stmt->execute([
        $user_id, trim($body['site_name']), $body['username'] ?? null,
        $encrypted, $body['url'] ?? null, $body['notes'] ?? null
    ]);
    json_response(['message' => 'Password saved', 'id' => (int)$db->lastInsertId()], 201);
}

error_response('Method not allowed', 405);
