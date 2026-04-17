<?php
/**
 * Contact Form Handler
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
$name = isset($_POST['contact_name']) ? trim($_POST['contact_name']) : '';
$email = isset($_POST['contact_email']) ? trim(filter_var($_POST['contact_email'], FILTER_SANITIZE_EMAIL)) : '';
$subject = isset($_POST['subject']) ? trim($_POST['subject']) : '';
$message = isset($_POST['contact_message']) ? trim($_POST['contact_message']) : '';

// Validation
$errors = [];

if (empty($name)) {
    $errors[] = 'Name is required';
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Valid email is required';
}

if (empty($subject)) {
    $errors[] = 'Subject is required';
}

if (empty($message)) {
    $errors[] = 'Message is required';
}

if (!empty($errors)) {
    sendResponse(false, implode(', ', $errors));
}

// Database insertion
try {
    $db = Database::getInstance()->getConnection();
    
    $stmt = $db->prepare("
        INSERT INTO contact_messages (name, email, subject, message, created_at)
        VALUES (?, ?, ?, ?, NOW())
    ");
    
    $stmt->execute([
        $name,
        $email,
        $subject,
        $message
    ]);
    
    $messageId = $db->lastInsertId();
    
    sendResponse(true, 'Message sent successfully! We\'ll get back to you soon.', ['id' => $messageId]);
    
} catch (PDOException $e) {
    error_log("Contact form error: " . $e->getMessage());
    sendResponse(false, 'Unable to send message. Please try again later.');
}
