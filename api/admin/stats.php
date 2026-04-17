<?php
define('SECURE_ACCESS', true);
require_once __DIR__ . '/../../includes/cors.php';
require_once __DIR__ . '/../../includes/Database.php';
require_once __DIR__ . '/../../includes/Auth.php';

header('Content-Type: application/json');

$auth = new Auth();
if (!$auth->isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    $stats = [];
    
    // Demo requests
    $stmt = $db->query("SELECT COUNT(*) as total FROM demo_requests");
    $stats['demo_requests'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    $stmt = $db->query("SELECT COUNT(*) as total FROM demo_requests WHERE status = 'pending'");
    $stats['pending_demos'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Messages
    $stmt = $db->query("SELECT COUNT(*) as total FROM contact_messages");
    $stats['messages'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    $stmt = $db->query("SELECT COUNT(*) as total FROM contact_messages WHERE is_read = 0");
    $stats['unread_messages'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    // Screenshots
    $stmt = $db->query("SELECT COUNT(*) as total FROM screenshots WHERE is_active = 1");
    $stats['screenshots'] = $stmt->fetch(PDO::FETCH_ASSOC)['total'];
    
    echo json_encode(['success' => true, 'stats' => $stats]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database error']);
}
