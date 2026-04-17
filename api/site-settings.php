<?php
/**
 * Site Settings API
 * Fetches public site settings from database
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../includes/cors.php';
require_once __DIR__ . '/../includes/Database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    // Fetch only public settings (contact info, site name, etc.)
    $publicSettings = [
        'site_name',
        'site_tagline', 
        'site_email',
        'support_email',
        'site_phone',
        'site_address',
        'address_holding'
    ];
    
    $placeholders = implode(',', array_fill(0, count($publicSettings), '?'));
    $stmt = $db->prepare("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ($placeholders)");
    $stmt->execute($publicSettings);
    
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
    echo json_encode([
        'success' => false,
        'message' => 'Failed to fetch settings'
    ]);
}
