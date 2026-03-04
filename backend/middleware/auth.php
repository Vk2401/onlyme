<?php
require_once __DIR__ . '/../config/env.php';
require_once __DIR__ . '/../utils/jwt.php';
require_once __DIR__ . '/../middleware/response.php';

function authenticate() {
    $headers = getallheaders();
    $auth = $headers['Authorization'] ?? $headers['authorization'] ?? '';

    if (!str_starts_with($auth, 'Bearer ')) {
        error_response('Authentication required', 401);
    }

    $token = substr($auth, 7);
    $payload = jwt_decode($token);

    if (!$payload || !isset($payload['user_id'])) {
        error_response('Invalid or expired token', 401);
    }

    return $payload['user_id'];
}
