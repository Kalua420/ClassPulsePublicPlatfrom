<?php
/**
 * Demo Request Form Handler
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/includes/cors.php';
require_once __DIR__ . '/includes/csrf.php';
require_once __DIR__ . '/includes/Database.php';

header('Content-Type: application/json');

// Response helper
function sendResponse($success, $message, $data = null) {
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);
    exit;
}

// Validate request method
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(false, 'Invalid request method');
}

// Validate CSRF token
CSRF::requireValidToken();

// Get and sanitize input
$name = isset($_POST['name']) ? trim($_POST['name']) : '';
$email = isset($_POST['email']) ? trim(filter_var($_POST['email'], FILTER_SANITIZE_EMAIL)) : '';
$phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
$institution = isset($_POST['institution']) ? trim($_POST['institution']) : '';
$students_count = isset($_POST['students']) ? trim($_POST['students']) : '';
$service = isset($_POST['service']) ? trim($_POST['service']) : '';
$message = isset($_POST['message']) ? trim($_POST['message']) : '';

// Validation
$errors = [];

if (empty($name)) {
    $errors[] = 'Name is required';
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Valid email is required';
}

if (empty($service)) {
    $errors[] = 'Please select a service';
}

if (!empty($errors)) {
    sendResponse(false, implode(', ', $errors));
}

// Database insertion
try {
    $db = Database::getInstance()->getConnection();
    
    $stmt = $db->prepare("
        INSERT INTO demo_requests (name, email, phone, institution, students_count, service, message, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', NOW())
    ");
    
    $stmt->execute([
        $name,
        $email,
        $phone,
        $institution,
        $students_count,
        $service,
        $message
    ]);
    
    $requestId = $db->lastInsertId();
    
    sendResponse(true, 'Demo request submitted successfully! We\'ll contact you soon.', ['id' => $requestId]);
    
} catch (PDOException $e) {
    error_log("Demo request error: " . $e->getMessage());
    sendResponse(false, 'Unable to process request. Please try again later.');
}
