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

// Get base URL for images
$baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') 
           . '://' . $_SERVER['HTTP_HOST'] 
           . str_replace('/api/admin', '', dirname($_SERVER['REQUEST_URI'])) . '/';

switch ($method) {
    case 'GET':
        $stmt = $db->query("SELECT * FROM products ORDER BY display_order ASC, created_at DESC");
        $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($products as &$product) {
            if ($product['image_path']) {
                $product['image_url'] = $baseUrl . $product['image_path'];
            }
            $product['features'] = json_decode($product['features'] ?? '[]', true);
        }
        
        echo json_encode(['success' => true, 'data' => $products]);
        break;
        
    case 'POST':
        // Check if this is an image update
        if (isset($_POST['action']) && $_POST['action'] === 'update_image') {
            if (!isset($_FILES['image']) || !isset($_POST['id'])) {
                echo json_encode(['success' => false, 'message' => 'Missing image file or ID']);
                break;
            }
            
            $id = intval($_POST['id']);
            $file = $_FILES['image'];
            
            $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            if (!in_array($file['type'], $allowedTypes)) {
                echo json_encode(['success' => false, 'message' => 'Invalid file type']);
                break;
            }
            
            if ($file['size'] > 5 * 1024 * 1024) {
                echo json_encode(['success' => false, 'message' => 'File too large. Max 5MB']);
                break;
            }
            
            $uploadDir = __DIR__ . '/../../uploads/products/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }
            
            // Get existing product to delete old image
            $stmt = $db->prepare("SELECT image_path FROM products WHERE id = ?");
            $stmt->execute([$id]);
            $existing = $stmt->fetch();
            
            $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
            $filename = 'product-' . $id . '-' . time() . '.' . $ext;
            $filepath = $uploadDir . $filename;
            
            if (move_uploaded_file($file['tmp_name'], $filepath)) {
                // Delete old file
                if ($existing && $existing['image_path']) {
                    $oldPath = __DIR__ . '/../../' . $existing['image_path'];
                    if (file_exists($oldPath)) unlink($oldPath);
                }
                
                $imagePath = 'uploads/products/' . $filename;
                $stmt = $db->prepare("UPDATE products SET image_path = ? WHERE id = ?");
                $stmt->execute([$imagePath, $id]);
                
                echo json_encode([
                    'success' => true,
                    'message' => 'Image updated',
                    'image_url' => $baseUrl . $imagePath
                ]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to upload']);
            }
            break;
        }
        
        // Create new product
        $name = trim($_POST['name'] ?? '');
        $slug = trim($_POST['slug'] ?? '');
        $tagline = trim($_POST['tagline'] ?? '');
        $description = trim($_POST['description'] ?? '');
        $icon = trim($_POST['icon'] ?? 'fas fa-box');
        $features = $_POST['features'] ?? '[]';
        $isFeatured = isset($_POST['is_featured']) && $_POST['is_featured'] === 'true';
        $displayOrder = intval($_POST['display_order'] ?? 0);
        $pageFile = trim($_POST['page_file'] ?? '');
        $demoUrl = trim($_POST['demo_url'] ?? '');
        
        if (empty($name) || empty($slug)) {
            echo json_encode(['success' => false, 'message' => 'Name and slug required']);
            break;
        }
        
        // Generate slug if not provided
        if (empty($slug)) {
            $slug = strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $name));
        }
        
        // Auto-generate page_file if not provided
        if (empty($pageFile)) {
            $pageFile = 'product-' . $slug . '.html';
        }
        
        $imagePath = null;
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $file = $_FILES['image'];
            $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            
            if (in_array($file['type'], $allowedTypes) && $file['size'] <= 5 * 1024 * 1024) {
                $uploadDir = __DIR__ . '/../../uploads/products/';
                if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
                
                $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
                $filename = $slug . '-' . time() . '.' . $ext;
                $filepath = $uploadDir . $filename;
                
                if (move_uploaded_file($file['tmp_name'], $filepath)) {
                    $imagePath = 'uploads/products/' . $filename;
                }
            }
        }
        
        $stmt = $db->prepare("
            INSERT INTO products (name, slug, tagline, description, icon, image_path, features, is_featured, display_order, page_file, demo_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$name, $slug, $tagline, $description, $icon, $imagePath, $features, $isFeatured, $displayOrder, $pageFile, $demoUrl]);
        
        echo json_encode(['success' => true, 'message' => 'Product created', 'id' => $db->lastInsertId()]);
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
            $stmt = $db->prepare("UPDATE products SET is_active = NOT is_active WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['success' => true, 'message' => 'Status toggled']);
            break;
        }
        
        // Toggle featured
        if (isset($input['toggle_featured'])) {
            $stmt = $db->prepare("UPDATE products SET is_featured = NOT is_featured WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(['success' => true, 'message' => 'Featured status toggled']);
            break;
        }
        
        // Update product details
        $name = trim($input['name'] ?? '');
        $slug = trim($input['slug'] ?? '');
        $tagline = trim($input['tagline'] ?? '');
        $description = trim($input['description'] ?? '');
        $icon = trim($input['icon'] ?? 'fas fa-box');
        $features = $input['features'] ?? [];
        $displayOrder = intval($input['display_order'] ?? 0);
        $pageFile = trim($input['page_file'] ?? '');
        $demoUrl = trim($input['demo_url'] ?? '');
        
        if (empty($name)) {
            echo json_encode(['success' => false, 'message' => 'Name required']);
            break;
        }
        
        $featuresJson = is_array($features) ? json_encode($features) : $features;
        
        $stmt = $db->prepare("
            UPDATE products SET name = ?, slug = ?, tagline = ?, description = ?, icon = ?, features = ?, display_order = ?, page_file = ?, demo_url = ?
            WHERE id = ?
        ");
        $stmt->execute([$name, $slug, $tagline, $description, $icon, $featuresJson, $displayOrder, $pageFile, $demoUrl, $id]);
        
        echo json_encode(['success' => true, 'message' => 'Product updated']);
        break;
        
    case 'DELETE':
        $id = $_GET['id'] ?? 0;
        
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'ID required']);
            break;
        }
        
        // Get image path first
        $stmt = $db->prepare("SELECT image_path FROM products WHERE id = ?");
        $stmt->execute([$id]);
        $product = $stmt->fetch();
        
        if ($product) {
            if ($product['image_path']) {
                $filepath = __DIR__ . '/../../' . $product['image_path'];
                if (file_exists($filepath)) unlink($filepath);
            }
            
            $stmt = $db->prepare("DELETE FROM products WHERE id = ?");
            $stmt->execute([$id]);
            
            echo json_encode(['success' => true, 'message' => 'Product deleted']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Product not found']);
        }
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid method']);
}
