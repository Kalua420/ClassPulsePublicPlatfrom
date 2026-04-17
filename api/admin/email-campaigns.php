<?php
/**
 * Email Campaigns API
 * View sent email campaign history
 */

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

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
        $status = $_GET['status'] ?? '';
        
        $sql = "SELECT c.*, t.name as template_name 
                FROM email_campaigns c 
                LEFT JOIN email_templates t ON c.template_id = t.id";
        $params = [];
        
        if ($status && in_array($status, ['sent', 'failed', 'pending'])) {
            $sql .= " WHERE c.status = ?";
            $params[] = $status;
        }
        
        $sql .= " ORDER BY c.created_at DESC LIMIT ?";
        $params[] = $limit;
        
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $campaigns = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Get stats
        $statsStmt = $db->query("SELECT 
            COUNT(*) as total,
            SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) as sent,
            SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
            FROM email_campaigns");
        $stats = $statsStmt->fetch(PDO::FETCH_ASSOC);
        
        echo json_encode([
            'success' => true, 
            'data' => $campaigns,
            'stats' => $stats
        ]);
        break;
        
    case 'DELETE':
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'Campaign ID is required']);
            break;
        }
        
        $stmt = $db->prepare("DELETE FROM email_campaigns WHERE id = ?");
        $stmt->execute([$id]);
        
        echo json_encode(['success' => true, 'message' => 'Campaign record deleted']);
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid method']);
}
