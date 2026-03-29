<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/response.php';
require_once __DIR__ . '/../../utils/jwt.php';
require_once __DIR__ . '/../../config/env.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    error_response('Method not allowed', 405);
}

$body = get_json_body();
require_fields($body, ['email', 'password']);

$email = trim(strtolower($body['email']));
$password = $body['password'];

$db = Database::getInstance()->getConnection();

$stmt = $db->prepare('SELECT id, name, email, password, language, currency FROM users WHERE email = ?');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    error_response('Invalid email or password', 401);
}

$token = jwt_encode(['user_id' => $user['id']]);

json_response([
    'message' => 'Login successful',
    'token' => $token,
    'user' => [
        'id' => (int)$user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'language' => $user['language'] ?? 'en',
        'currency' => $user['currency'] ?? 'INR',
    ]
]);
