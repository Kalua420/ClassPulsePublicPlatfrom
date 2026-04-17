<?php
/**
 * Forgot Password API
 * Sends password reset email via SMTP
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../../includes/cors.php';
require_once __DIR__ . '/../../includes/Database.php';
require_once __DIR__ . '/../../includes/Mailer.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$email = trim($_POST['email'] ?? '');

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Valid email is required']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Check if user exists
    $stmt = $db->prepare("SELECT id, email, full_name FROM users WHERE email = ? AND is_active = TRUE");
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    
    // Always return success to prevent email enumeration
    if (!$user) {
        echo json_encode(['success' => true, 'message' => 'If the email exists, a reset link will be sent']);
        exit;
    }
    
    // Generate token
    $token = bin2hex(random_bytes(32));
    $expiresAt = date('Y-m-d H:i:s', time() + 3600); // 1 hour
    
    // Delete old tokens for this user
    $stmt = $db->prepare("DELETE FROM password_resets WHERE user_id = ?");
    $stmt->execute([$user['id']]);
    
    // Insert new token
    $stmt = $db->prepare("INSERT INTO password_resets (user_id, token, expires_at, created_at) VALUES (?, ?, ?, NOW())");
    $stmt->execute([$user['id'], hash('sha256', $token), $expiresAt]);
    
    // Send email via SMTP
    $resetLink = SITE_URL . "/admin/reset-password.html?token=" . $token;
    $mailer = new Mailer();
    $mailSent = $mailer->sendPasswordReset(
        $user['email'],
        $user['full_name'] ?: 'Admin',
        $resetLink
    );
    
    if ($mailSent) {
        // Log activity
        $stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, description, ip_address, created_at) VALUES (?, 'password_reset_request', 'Password reset email sent', ?, NOW())");
        $stmt->execute([$user['id'], $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0']);
        
        echo json_encode(['success' => true, 'message' => 'Password reset link has been sent to your email']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to send email. Please try again later.']);
    }
    
} catch (Exception $e) {
    error_log("Forgot password error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'An error occurred. Please try again.']);
}
