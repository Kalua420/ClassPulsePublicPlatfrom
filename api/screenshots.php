<?php
/**
 * Screenshots API
 * Returns screenshots for a specific user role
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../includes/cors.php';
require_once __DIR__ . '/../includes/Database.php';

header('Content-Type: application/json');

$role = isset($_GET['role']) ? trim($_GET['role']) : '';

$validRoles = ['super_admin', 'department_admin', 'teacher', 'student'];

if (empty($role) || !in_array($role, $validRoles)) {
    echo json_encode([
        'success' => false,
        'message' => 'Invalid role specified',
        'data' => []
    ]);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    $stmt = $db->prepare("
        SELECT id, title, description, image_path, thumbnail_path
        FROM screenshots
        WHERE user_role = ? AND is_active = TRUE
        ORDER BY display_order ASC
    ");
    $stmt->execute([$role]);
    $screenshots = $stmt->fetchAll();
    
    // Add full URL to image paths
    $baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') 
               . '://' . $_SERVER['HTTP_HOST'] 
               . dirname(dirname($_SERVER['REQUEST_URI'])) . '/';
    
    foreach ($screenshots as &$screenshot) {
        $screenshot['image_url'] = $baseUrl . $screenshot['image_path'];
        if ($screenshot['thumbnail_path']) {
            $screenshot['thumbnail_url'] = $baseUrl . $screenshot['thumbnail_path'];
        }
    }
    
    echo json_encode([
        'success' => true,
        'role' => $role,
        'count' => count($screenshots),
        'data' => $screenshots
    ]);
    
} catch (Exception $e) {
    error_log("Screenshots API error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Failed to fetch screenshots',
        'data' => []
    ]);
}
