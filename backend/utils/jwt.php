<?php
function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}

function jwt_encode($payload) {
    $secret = getenv('JWT_SECRET') ?: 'default_secret';
    $header = base64url_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
    $payload['iat'] = time();
    $payload['exp'] = time() + (60 * 60 * 24 * 30); // 30 days
    $payload_encoded = base64url_encode(json_encode($payload));
    $signature = base64url_encode(hash_hmac('sha256', "$header.$payload_encoded", $secret, true));
    return "$header.$payload_encoded.$signature";
}

function jwt_decode($token) {
    $secret = getenv('JWT_SECRET') ?: 'default_secret';
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;

    [$header, $payload, $signature] = $parts;
    $valid_signature = base64url_encode(hash_hmac('sha256', "$header.$payload", $secret, true));

    if (!hash_equals($valid_signature, $signature)) return null;

    $data = json_decode(base64url_decode($payload), true);
    if (!$data || (isset($data['exp']) && $data['exp'] < time())) return null;

    return $data;
}
