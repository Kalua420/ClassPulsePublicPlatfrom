<?php
/**
 * Admin Settings API
 * Manage site settings from admin dashboard
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../../includes/cors.php';
require_once __DIR__ . '/../../includes/Database.php';
require_once __DIR__ . '/../../includes/Auth.php';

header('Content-Type: application/json');

// Check authentication
$auth = new Auth();

if (!$auth->isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$user = $auth->getCurrentUser();
$db = Database::getInstance()->getConnection();

// Handle different request methods
switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        getSettings($db);
        break;
    case 'PUT':
        updateSettings($db, $user);
        break;
    default:
        http_response_code(405);
        echo json_encode(['success' => false, 'message' => 'Method not allowed']);
}

function getSettings($db) {
    try {
        $stmt = $db->query("SELECT setting_key, setting_value, setting_type, description FROM site_settings ORDER BY id");
        $settings = [];
        
        while ($row = $stmt->fetch()) {
            $settings[$row['setting_key']] = $row['setting_value'];
        }
        
        echo json_encode([
            'success' => true,
            'data' => $settings
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to fetch settings']);
    }
}

function updateSettings($db, $user) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['settings']) || !is_array($input['settings'])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Invalid request data']);
        return;
    }
    
    // Allowed settings that can be updated
    $allowedSettings = [
        'site_name',
        'site_tagline',
        'site_email',
        'support_email',
        'site_phone',
        'site_address',
        'address_holding',
        'maintenance_mode',
        'allow_demo_requests',
        'max_login_attempts',
        'lockout_duration',
        'session_lifetime',
        'google_analytics_id',
        'facebook_pixel_id',
        // SMTP Settings
        'smtp_host',
        'smtp_port',
        'smtp_user',
        'smtp_pass',
        'smtp_from',
        'smtp_from_name',
        'smtp_encryption'
    ];
    
    try {
        $db->beginTransaction();
        
        $stmt = $db->prepare("UPDATE site_settings SET setting_value = ?, updated_by = ?, updated_at = NOW() WHERE setting_key = ?");
        
        foreach ($input['settings'] as $key => $value) {
            if (in_array($key, $allowedSettings)) {
                $stmt->execute([$value, $user['id'], $key]);
            }
        }
        
        $db->commit();
        
        echo json_encode([
            'success' => true,
            'message' => 'Settings updated successfully'
        ]);
    } catch (Exception $e) {
        $db->rollBack();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to update settings']);
    }
}
