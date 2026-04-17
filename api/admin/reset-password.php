<?php
/**
 * Reset Password API
 * Validates token and updates password
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../../includes/cors.php';
require_once __DIR__ . '/../../includes/Database.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request method']);
    exit;
}

$token = trim($_POST['token'] ?? '');
$password = $_POST['password'] ?? '';
$confirmPassword = $_POST['confirm_password'] ?? '';

// URL decode the token in case it was encoded
$token = urldecode($token);

if (empty($token)) {
    echo json_encode(['success' => false, 'message' => 'Invalid reset token']);
    exit;
}

if (empty($password) || strlen($password) < 8) {
    echo json_encode(['success' => false, 'message' => 'Password must be at least 8 characters']);
    exit;
}

if ($password !== $confirmPassword) {
    echo json_encode(['success' => false, 'message' => 'Passwords do not match']);
    exit;
}

try {
    $db = Database::getInstance()->getConnection();
    
    $hashedToken = hash('sha256', $token);
    
    // Find valid token
    $stmt = $db->prepare("
        SELECT pr.id, pr.user_id, pr.expires_at, pr.used, u.email
        FROM password_resets pr
        JOIN users u ON pr.user_id = u.id
        WHERE pr.token = ?
    ");
    $stmt->execute([$hashedToken]);
    $reset = $stmt->fetch();
    
    // Log for debugging
    if (!$reset) {
        error_log("Password reset: No token found for hash: " . substr($hashedToken, 0, 20) . "...");
    } else if ($reset['used']) {
        error_log("Password reset: Token already used for user: " . $reset['email']);
    } else if (strtotime($reset['expires_at']) < time()) {
        error_log("Password reset: Token expired at " . $reset['expires_at'] . " for user: " . $reset['email']);
    }
    
    if (!$reset || $reset['used'] || strtotime($reset['expires_at']) < time()) {
        echo json_encode(['success' => false, 'message' => 'Invalid or expired reset link. Please request a new one.']);
        exit;
    }
    
    // Update password
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $db->prepare("UPDATE users SET password_hash = ?, login_attempts = 0, locked_until = NULL WHERE id = ?");
    $stmt->execute([$passwordHash, $reset['user_id']]);
    
    // Mark token as used
    $stmt = $db->prepare("UPDATE password_resets SET used = TRUE WHERE id = ?");
    $stmt->execute([$reset['id']]);
    
    // Clear all sessions for this user
    $stmt = $db->prepare("DELETE FROM user_sessions WHERE user_id = ?");
    $stmt->execute([$reset['user_id']]);
    
    // Log activity
    $stmt = $db->prepare("INSERT INTO activity_logs (user_id, action, description, ip_address, created_at) VALUES (?, 'password_reset', 'Password was reset successfully', ?, NOW())");
    $stmt->execute([$reset['user_id'], $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0']);
    
    echo json_encode(['success' => true, 'message' => 'Password reset successfully! You can now login with your new password.']);
    
} catch (Exception $e) {
    error_log("Reset password error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'An error occurred. Please try again.']);
}
