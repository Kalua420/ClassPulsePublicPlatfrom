<?php
/**
 * Message Replies API
 * Fetches all replies sent to a specific message/email
 */

define('SECURE_ACCESS', true);
require_once '../../includes/cors.php';
require_once '../../includes/Database.php';
require_once '../../includes/Auth.php';

header('Content-Type: application/json');

$auth = new Auth();
if (!$auth->isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$messageId = intval($_GET['message_id'] ?? 0);
$demoId = intval($_GET['demo_id'] ?? 0);
$email = trim($_GET['email'] ?? '');

if (!$messageId && !$demoId && !$email) {
    echo json_encode(['success' => false, 'message' => 'message_id, demo_id, or email required']);
    exit;
}

try {
    // First check if the table exists, if not create it
    $tableCheck = $db->query("SHOW TABLES LIKE 'message_replies'");
    if ($tableCheck->rowCount() === 0) {
        // Create the table
        $db->exec("
            CREATE TABLE IF NOT EXISTS message_replies (
                id INT AUTO_INCREMENT PRIMARY KEY,
                message_id INT DEFAULT 0 COMMENT 'Reference to contact_messages.id',
                demo_id INT DEFAULT 0 COMMENT 'Reference to demo_requests.id',
                recipient_email VARCHAR(255) NOT NULL,
                recipient_name VARCHAR(255),
                subject VARCHAR(500) NOT NULL,
                body TEXT NOT NULL,
                sent_by INT COMMENT 'Admin user ID who sent the reply',
                sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_message_id (message_id),
                INDEX idx_demo_id (demo_id),
                INDEX idx_recipient_email (recipient_email),
                INDEX idx_sent_at (sent_at)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        echo json_encode(['success' => true, 'data' => []]);
        exit;
    }
    
    // Check if demo_id column exists, add if not
    $colCheck = $db->query("SHOW COLUMNS FROM message_replies LIKE 'demo_id'");
    if ($colCheck->rowCount() === 0) {
        $db->exec("ALTER TABLE message_replies ADD COLUMN demo_id INT DEFAULT 0 AFTER message_id, ADD INDEX idx_demo_id (demo_id)");
    }
    
    // Build query - search by email (case-insensitive) OR message_id OR demo_id
    $params = [];
    $conditions = [];
    
    if ($email) {
        $conditions[] = "LOWER(TRIM(mr.recipient_email)) = LOWER(TRIM(?))";
        $params[] = $email;
    }
    
    if ($messageId > 0) {
        $conditions[] = "mr.message_id = ?";
        $params[] = $messageId;
    }
    
    if ($demoId > 0) {
        $conditions[] = "mr.demo_id = ?";
        $params[] = $demoId;
    }
    
    $whereClause = implode(' OR ', $conditions);
    
    $sql = "SELECT mr.*, u.full_name as sent_by_name 
            FROM message_replies mr 
            LEFT JOIN users u ON mr.sent_by = u.id 
            WHERE {$whereClause}
            ORDER BY mr.sent_at DESC";
    
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $replies = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode(['success' => true, 'data' => $replies]);
    
} catch (Exception $e) {
    error_log("Message replies error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Failed to fetch replies: ' . $e->getMessage(), 'data' => []]);
}
