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
require_fields($body, ['name', 'email', 'password']);

$name = trim($body['name']);
$email = trim(strtolower($body['email']));
$password = $body['password'];

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    error_response('Invalid email address');
}

if (strlen($password) < 6) {
    error_response('Password must be at least 6 characters');
}

$db = Database::getInstance()->getConnection();

// Check if email exists
$stmt = $db->prepare('SELECT id FROM users WHERE email = ?');
$stmt->execute([$email]);
if ($stmt->fetch()) {
    error_response('Email already registered');
}

// Create user
$hashed = password_hash($password, PASSWORD_BCRYPT);
$stmt = $db->prepare('INSERT INTO users (name, email, password) VALUES (?, ?, ?)');
$stmt->execute([$name, $email, $hashed]);

$user_id = $db->lastInsertId();
$token = jwt_encode(['user_id' => $user_id]);

json_response([
    'message' => 'Account created successfully',
    'token' => $token,
    'user' => [
        'id' => (int)$user_id,
        'name' => $name,
        'email' => $email,
        'language' => 'en',
        'currency' => 'INR',
    ]
], 201);
