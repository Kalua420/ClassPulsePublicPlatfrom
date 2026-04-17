<?php
/**
 * Clear Data API (Testing Tools)
 * Clears demo requests, messages, and replies tables
 * WARNING: This is for testing/development only!
 */

define('SECURE_ACCESS', true);
require_once '../../includes/cors.php';
require_once '../../includes/Database.php';
require_once '../../includes/Auth.php';

header('Content-Type: application/json');

// Check authentication
$auth = new Auth();
if (!$auth->isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);
$table = $input['table'] ?? '';

// Allowed tables
$allowedTables = ['demo_requests', 'contact_messages', 'message_replies', 'all'];

if (!in_array($table, $allowedTables)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid table specified']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    $deleted = 0;
    
    if ($table === 'all') {
        // Clear all tables
        $tables = ['demo_requests', 'contact_messages', 'message_replies'];
        foreach ($tables as $t) {
            $stmt = $db->query("SELECT COUNT(*) FROM $t");
            $deleted += $stmt->fetchColumn();
            $db->exec("DELETE FROM $t");
        }
        
        // Reset auto-increment
        foreach ($tables as $t) {
            $db->exec("ALTER TABLE $t AUTO_INCREMENT = 1");
        }
        
        echo json_encode([
            'success' => true, 
            'message' => 'All test data cleared',
            'deleted' => $deleted
        ]);
    } else {
        // Clear single table
        $stmt = $db->query("SELECT COUNT(*) FROM $table");
        $deleted = $stmt->fetchColumn();
        
        $db->exec("DELETE FROM $table");
        $db->exec("ALTER TABLE $table AUTO_INCREMENT = 1");
        
        echo json_encode([
            'success' => true, 
            'message' => "Table $table cleared",
            'deleted' => $deleted
        ]);
    }
    
} catch (Exception $e) {
    error_log("Clear data error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Failed to clear data: ' . $e->getMessage()]);
}
