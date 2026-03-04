<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../middleware/auth.php';

$user_id = authenticate();
$db = Database::getInstance()->getConnection();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') error_response('Method not allowed', 405);

if (!isset($_FILES['photo'])) error_response('No photo uploaded');

$file = $_FILES['photo'];
$allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
if (!in_array($file['type'], $allowed)) error_response('Invalid file type');
if ($file['size'] > 10 * 1024 * 1024) error_response('File too large (max 10MB)');

$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = uniqid('snap_') . '.' . $ext;
$upload_dir = __DIR__ . '/../../uploads/snapshots/';
if (!is_dir($upload_dir)) mkdir($upload_dir, 0755, true);

$filepath = $upload_dir . $filename;
if (!move_uploaded_file($file['tmp_name'], $filepath)) error_response('Upload failed');

$category = $_POST['category'] ?? 'Other';
$caption = $_POST['caption'] ?? null;

$stmt = $db->prepare('INSERT INTO snapshots (user_id, file_path, category, caption) VALUES (?, ?, ?, ?)');
$stmt->execute([$user_id, 'uploads/snapshots/' . $filename, $category, $caption]);

json_response(['message' => 'Photo uploaded', 'id' => (int)$db->lastInsertId(), 'file_path' => 'uploads/snapshots/' . $filename], 201);
