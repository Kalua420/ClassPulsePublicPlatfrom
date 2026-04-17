<?php
/**
 * Product Screenshots API
 * Returns all active screenshots for a specific product, grouped by role
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../includes/cors.php';
require_once __DIR__ . '/../includes/Database.php';

header('Content-Type: application/json');

$slug = isset($_GET['product']) ? trim($_GET['product']) : 'classpulse';

try {
    $db = Database::getInstance()->getConnection();
    
    // Get product ID from slug
    $stmt = $db->prepare("SELECT id FROM products WHERE slug = ? AND is_active = TRUE");
    $stmt->execute([$slug]);
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$product) {
        echo json_encode(['success' => false, 'message' => 'Product not found', 'data' => []]);
        exit;
    }
    
    $productId = $product['id'];
    
    // Get all active screenshots for this product grouped by role
    $stmt = $db->prepare("
        SELECT id, user_role, title, description, image_path
        FROM screenshots
        WHERE is_active = TRUE AND (product_id = ? OR product_id IS NULL)
        ORDER BY user_role, display_order ASC
    ");
    $stmt->execute([$productId]);
    $screenshots = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    // Add full URL to image paths
    $baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') 
               . '://' . $_SERVER['HTTP_HOST'] 
               . dirname(dirname($_SERVER['REQUEST_URI'])) . '/';
    
    // Group by role
    $grouped = [
        'super_admin' => [],
        'department_admin' => [],
        'teacher' => [],
        'student' => []
    ];
    
    foreach ($screenshots as $screenshot) {
        $screenshot['image_url'] = $baseUrl . $screenshot['image_path'];
        $role = $screenshot['user_role'];
        if (isset($grouped[$role])) {
            $grouped[$role][] = $screenshot;
        }
    }
    
    echo json_encode([
        'success' => true,
        'product' => $slug,
        'data' => $grouped
    ]);
    
} catch (Exception $e) {
    error_log("Product Screenshots API error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Failed to fetch screenshots',
        'data' => []
    ]);
}
