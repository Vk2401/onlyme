<?php
function encrypt_value($value) {
    $key = getenv('ENCRYPTION_KEY') ?: 'default_encryption_key_32bytes!!';
    $key = substr(hash('sha256', $key, true), 0, 32);
    $iv = openssl_random_pseudo_bytes(16);
    $encrypted = openssl_encrypt($value, 'AES-256-CBC', $key, 0, $iv);
    return base64_encode($iv . '::' . $encrypted);
}

function decrypt_value($encrypted) {
    $key = getenv('ENCRYPTION_KEY') ?: 'default_encryption_key_32bytes!!';
    $key = substr(hash('sha256', $key, true), 0, 32);
    $data = base64_decode($encrypted);
    $parts = explode('::', $data, 2);
    if (count($parts) !== 2) return null;
    [$iv, $encrypted_data] = $parts;
    return openssl_decrypt($encrypted_data, 'AES-256-CBC', $key, 0, $iv);
}
