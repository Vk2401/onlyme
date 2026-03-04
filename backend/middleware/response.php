<?php
function json_response($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function error_response($message, $status = 400) {
    http_response_code($status);
    echo json_encode(['message' => $message]);
    exit;
}

function get_json_body() {
    $body = json_decode(file_get_contents('php://input'), true);
    if (!$body) error_response('Invalid JSON body');
    return $body;
}

function require_fields($body, $fields) {
    foreach ($fields as $field) {
        if (!isset($body[$field]) || trim($body[$field]) === '') {
            error_response("Field '$field' is required");
        }
    }
}
