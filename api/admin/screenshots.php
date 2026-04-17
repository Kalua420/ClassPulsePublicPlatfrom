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
$user = $auth->getCurrentUser();

// Get base URL for images
$baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') 
           . '://' . $_SERVER['HTTP_HOST'] 
           . str_replace('/api/admin', '', dirname($_SERVER['REQUEST_URI'])) . '/';

switch ($method) {
    case 'GET':
        // Get roles from ENUM
        $stmt = $db->query("SHOW COLUMNS FROM screenshots LIKE 'user_role'");
        $row = $stmt->fetch();
        preg_match("/^enum\(\'(.*)\'\)$/", $row['Type'], $matches);
        $roles = explode("','", $matches[1]);
        
        $role = $_GET['role'] ?? '';
        
        if ($role && in_array($role, $roles)) {
            // Get screenshots for specific role
            $stmt = $db->prepare("SELECT * FROM screenshots WHERE user_role = ? ORDER BY display_order ASC");
            $stmt->execute([$role]);
            $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        } else {
            // Get all screenshots grouped by role
            $stmt = $db->query("SELECT * FROM screenshots ORDER BY user_role, display_order ASC");
            $data = $stmt->fetchAll(PDO::FETCH_ASSOC);
        }
        
        // Add full URL to images
        foreach ($data as &$item) {
            $item['image_url'] = $baseUrl . $item['image_path'];
        }
        
        echo json_encode([
            'success' => true, 
            'data' => $data,
            'roles' => $roles
        ]);
        break;
        
    case 'POST':
        // Check if this is an image update request (POST with action=update_image)
        if (isset($_POST['action']) && $_POST['action'] === 'update_image') {
            if (!isset($_FILES['screenshot']) || !isset($_POST['id'])) {
                echo json_encode(['success' => false, 'message' => 'Missing screenshot file or ID']);
                break;
            }
            
            $id = intval($_POST['id']);
            $file = $_FILES['screenshot'];
            
            // Get existing screenshot
            $stmt = $db->prepare("SELECT * FROM screenshots WHERE id = ?");
            $stmt->execute([$id]);
            $existing = $stmt->fetch();
            
            if (!$existing) {
                echo json_encode(['success' => false, 'message' => 'Screenshot not found']);
                break;
            }
            
            $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            
            if (!in_array($file['type'], $allowedTypes)) {
                echo json_encode(['success' => false, 'message' => 'Invalid file type. Only JPG, PNG, GIF, WEBP allowed.']);
                break;
            }
            
            if ($file['size'] > 5 * 1024 * 1024) {
                echo json_encode(['success' => false, 'message' => 'File too large. Maximum 5MB allowed.']);
                break;
            }
            
            $uploadDir = __DIR__ . '/../../uploads/screenshots/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }
            
            $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
            $filename = $existing['user_role'] . '-' . time() . '-' . uniqid() . '.' . $ext;
            $filepath = $uploadDir . $filename;
            
            if (move_uploaded_file($file['tmp_name'], $filepath)) {
                // Delete old file if it exists
                $oldFilepath = __DIR__ . '/../../' . $existing['image_path'];
                if (file_exists($oldFilepath)) {
                    unlink($oldFilepath);
                }
                
                $imagePath = 'uploads/screenshots/' . $filename;
                
                $stmt = $db->prepare("UPDATE screenshots SET image_path = ? WHERE id = ?");
                $stmt->execute([$imagePath, $id]);
                
                echo json_encode([
                    'success' => true, 
                    'message' => 'Screenshot image updated successfully',
                    'image_path' => $imagePath,
                    'image_url' => $baseUrl . $imagePath
                ]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to upload file']);
            }
            break;
        }
        
        // Upload new screenshot
        if (!isset($_FILES['screenshot']) || !isset($_POST['user_role']) || !isset($_POST['title'])) {
            echo json_encode(['success' => false, 'message' => 'Missing required fields']);
            break;
        }
        
        $file = $_FILES['screenshot'];
        $userRole = $_POST['user_role'];
        $title = trim($_POST['title']);
        $description = trim($_POST['description'] ?? '');
        $displayOrder = intval($_POST['display_order'] ?? 0);
        
        $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        
        if (!in_array($file['type'], $allowedTypes)) {
            echo json_encode(['success' => false, 'message' => 'Invalid file type. Only JPG, PNG, GIF, WEBP allowed.']);
            break;
        }
        
        if ($file['size'] > 5 * 1024 * 1024) {
            echo json_encode(['success' => false, 'message' => 'File too large. Maximum 5MB allowed.']);
            break;
        }
        
        $uploadDir = __DIR__ . '/../../uploads/screenshots/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }
        
        $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = $userRole . '-' . time() . '-' . uniqid() . '.' . $ext;
        $filepath = $uploadDir . $filename;
        
        if (move_uploaded_file($file['tmp_name'], $filepath)) {
            $imagePath = 'uploads/screenshots/' . $filename;
            
            $stmt = $db->prepare("
                INSERT INTO screenshots (user_role, title, description, image_path, display_order, uploaded_by)
                VALUES (?, ?, ?, ?, ?, ?)
            ");
            $stmt->execute([$userRole, $title, $description, $imagePath, $displayOrder, $user['id']]);
            
            echo json_encode([
                'success' => true, 
                'message' => 'Screenshot uploaded successfully',
                'id' => $db->lastInsertId()
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Failed to upload file']);
        }
        break;
        
    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? 0;
        
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'ID required']);
            break;
        }
        
        // Toggle active status
        if (isset($input['toggle_active'])) {
            $stmt = $db->prepare("UPDATE screenshots SET is_active = NOT is_active WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['success' => true, 'message' => 'Status toggled']);
            break;
        }
        
        // Update screenshot details
        $userRole = $input['user_role'] ?? '';
        $title = trim($input['title'] ?? '');
        $description = trim($input['description'] ?? '');
        $displayOrder = intval($input['display_order'] ?? 0);
        
        if (empty($userRole) || empty($title)) {
            echo json_encode(['success' => false, 'message' => 'Role and title required']);
            break;
        }
        
        $stmt = $db->prepare("
            UPDATE screenshots SET user_role = ?, title = ?, description = ?, display_order = ?
            WHERE id = ?
        ");
        $stmt->execute([$userRole, $title, $description, $displayOrder, $id]);
        
        echo json_encode(['success' => true, 'message' => 'Screenshot updated']);
        break;
        
    case 'DELETE':
        $id = $_GET['id'] ?? 0;
        
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'ID required']);
            break;
        }
        
        // Get file path first
        $stmt = $db->prepare("SELECT image_path FROM screenshots WHERE id = ?");
        $stmt->execute([$id]);
        $screenshot = $stmt->fetch();
        
        if ($screenshot) {
            // Delete file
            $filepath = __DIR__ . '/../../' . $screenshot['image_path'];
            if (file_exists($filepath)) {
                unlink($filepath);
            }
            
            // Delete from database
            $stmt = $db->prepare("DELETE FROM screenshots WHERE id = ?");
            $stmt->execute([$id]);
            
            echo json_encode(['success' => true, 'message' => 'Screenshot deleted']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Screenshot not found']);
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid method']);
}
