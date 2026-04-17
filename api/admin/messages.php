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

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 100;
        $status = $_GET['status'] ?? '';
        
        $sql = "SELECT id, name, email, subject, message, 
                CASE WHEN is_read = 1 THEN 'read' ELSE 'unread' END as status,
                created_at FROM contact_messages";
        $params = [];
        
        if ($status === 'unread') {
            $sql .= " WHERE is_read = 0";
        } elseif ($status === 'read') {
            $sql .= " WHERE is_read = 1";
        }
        
        $sql .= " ORDER BY created_at DESC LIMIT ?";
        $params[] = $limit;
        
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        echo json_encode(['success' => true, 'data' => $data]);
        break;
        
    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? 0;
        $status = $input['status'] ?? '';
        
        if (!$id || !$status) {
            echo json_encode(['success' => false, 'message' => 'ID and status required']);
            break;
        }
        
        $isRead = ($status === 'read') ? 1 : 0;
        $stmt = $db->prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?");
        $stmt->execute([$isRead, $id]);
        
        echo json_encode(['success' => true, 'message' => 'Status updated']);
        break;
        
    case 'DELETE':
        // Support both single ID (query param) and bulk IDs (JSON body)
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!empty($input['ids']) && is_array($input['ids'])) {
            // Bulk delete
            $ids = array_map('intval', $input['ids']);
            $ids = array_filter($ids, fn($id) => $id > 0);
            
            if (empty($ids)) {
                echo json_encode(['success' => false, 'message' => 'No valid IDs provided']);
                break;
            }
            
            $placeholders = implode(',', array_fill(0, count($ids), '?'));
            $stmt = $db->prepare("DELETE FROM contact_messages WHERE id IN ($placeholders)");
            $stmt->execute($ids);
            
            $deleted = $stmt->rowCount();
            echo json_encode(['success' => true, 'message' => "$deleted message(s) deleted", 'deleted' => $deleted]);
        } else {
            // Single delete (backward compatible)
            $id = $_GET['id'] ?? ($input['id'] ?? 0);
            
            if (!$id) {
                echo json_encode(['success' => false, 'message' => 'ID required']);
                break;
            }
            
            $stmt = $db->prepare("DELETE FROM contact_messages WHERE id = ?");
            $stmt->execute([$id]);
            
            echo json_encode(['success' => true, 'message' => 'Deleted successfully']);
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid method']);
}
