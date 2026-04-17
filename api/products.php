<?php
/**
 * Public Products API
 * Returns active products for the website
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../includes/cors.php';
require_once __DIR__ . '/../includes/Database.php';

header('Content-Type: application/json');

try {
    $db = Database::getInstance()->getConnection();
    
    $slug = isset($_GET['slug']) ? trim($_GET['slug']) : '';
    
    if ($slug) {
        // Get single product by slug
        $stmt = $db->prepare("
            SELECT id, name, slug, tagline, description, icon, image_path, features, is_featured, page_file, demo_url
            FROM products
            WHERE slug = ? AND is_active = TRUE
        ");
        $stmt->execute([$slug]);
        $product = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($product) {
            $baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') 
                       . '://' . $_SERVER['HTTP_HOST'] 
                       . dirname(dirname($_SERVER['REQUEST_URI'])) . '/';
            
            if ($product['image_path']) {
                $product['image_url'] = $baseUrl . $product['image_path'];
            }
            $product['features'] = json_decode($product['features'] ?? '[]', true);
            
            echo json_encode(['success' => true, 'data' => $product]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Product not found']);
        }
    } else {
        // Get all active products
        $stmt = $db->query("
            SELECT id, name, slug, tagline, description, icon, image_path, features, is_featured, page_file, demo_url
            FROM products
            WHERE is_active = TRUE
            ORDER BY display_order ASC, created_at DESC
        ");
        $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $baseUrl = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http') 
                   . '://' . $_SERVER['HTTP_HOST'] 
                   . dirname(dirname($_SERVER['REQUEST_URI'])) . '/';
        
        foreach ($products as &$product) {
            if ($product['image_path']) {
                $product['image_url'] = $baseUrl . $product['image_path'];
            }
            $product['features'] = json_decode($product['features'] ?? '[]', true);
        }
        
        echo json_encode(['success' => true, 'data' => $products]);
    }
    
} catch (Exception $e) {
    error_log("Products API error: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Failed to fetch products',
        'data' => []
    ]);
}
