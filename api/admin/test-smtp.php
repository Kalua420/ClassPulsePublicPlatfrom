<?php
/**
 * Test SMTP Connection API
 * Tests the SMTP configuration from database
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../../includes/cors.php';
require_once __DIR__ . '/../../includes/Database.php';
require_once __DIR__ . '/../../includes/Auth.php';
require_once __DIR__ . '/../../includes/Mailer.php';

header('Content-Type: application/json');

// Check authentication
$auth = new Auth();
if (!$auth->isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

try {
    $mailer = new Mailer();
    
    // Get current config (password masked)
    $config = $mailer->getConfig();
    
    if (!$config['configured']) {
        echo json_encode([
            'success' => false,
            'message' => 'SMTP is not configured. Please fill in all SMTP settings.',
            'config' => $config
        ]);
        exit;
    }
    
    // Test the connection
    $result = $mailer->testConnection();
    
    echo json_encode([
        'success' => $result['success'],
        'message' => $result['message'],
        'config' => $config
    ]);
    
} catch (Exception $e) {
    error_log("SMTP Test Error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Failed to test SMTP: ' . $e->getMessage()
    ]);
}
