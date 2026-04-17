<?php
/**
 * Authentication Class
 * Handles user login, logout, session management
 */

require_once __DIR__ . '/Database.php';

class Auth {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
        $this->initSession();
    }
    
    /**
     * Initialize session with secure settings
     */
    private function initSession() {
        if (session_status() === PHP_SESSION_NONE) {
            // Set session cookie parameters before starting session
            ini_set('session.cookie_httponly', 1);
            ini_set('session.use_only_cookies', 1);
            ini_set('session.cookie_samesite', 'Lax');
            
            // Set session lifetime
            ini_set('session.gc_maxlifetime', SESSION_LIFETIME);
            
            session_set_cookie_params([
                'lifetime' => SESSION_LIFETIME,
                'path' => '/',
                'domain' => '',
                'secure' => true, // Requires HTTPS
                'httponly' => true,
                'samesite' => 'Strict'
            ]);
            
            session_start();
        }
    }
    
    /**
     * Validate current session
     */
    private function validateSession() {
        if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
            return false;
        }
        
        // Check session timeout
        if (isset($_SESSION['last_activity'])) {
            $inactive = time() - $_SESSION['last_activity'];
            if ($inactive > SESSION_LIFETIME) {
                $this->logout();
                return false;
            }
        }
        
        // Update last activity time
        $_SESSION['last_activity'] = time();
        
        return true;
    }
    
    /**
     * Register a new user
     */
    public function register($username, $email, $password, $fullName = '', $role = 'editor') {
        if (strlen($password) < PASSWORD_MIN_LENGTH) {
            return ['success' => false, 'message' => 'Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters'];
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'message' => 'Invalid email address'];
        }
        
        $stmt = $this->db->prepare("SELECT id FROM users WHERE email = ? OR username = ?");
        $stmt->execute([$email, $username]);
        
        if ($stmt->fetch()) {
            return ['success' => false, 'message' => 'Username or email already exists'];
        }
        
        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        
        $stmt = $this->db->prepare("
            INSERT INTO users (username, email, password_hash, full_name, role, created_at)
            VALUES (?, ?, ?, ?, ?, NOW())
        ");
        
        try {
            $stmt->execute([$username, $email, $passwordHash, $fullName, $role]);
            $userId = $this->db->lastInsertId();
            $this->logActivity($userId, 'register', 'New user registered');
            return ['success' => true, 'message' => 'Registration successful', 'user_id' => $userId];
        } catch (PDOException $e) {
            error_log("Registration error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Registration failed'];
        }
    }
    
    /**
     * Login user
     */
    public function login($email, $password, $remember = false) {
        $stmt = $this->db->prepare("
            SELECT id, username, email, password_hash, full_name, role, is_active, 
                   login_attempts, locked_until
            FROM users WHERE email = ?
        ");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if (!$user) {
            return ['success' => false, 'message' => 'Invalid email or password'];
        }
        
        // Check if account is locked
        if ($user['locked_until'] && strtotime($user['locked_until']) > time()) {
            $remaining = ceil((strtotime($user['locked_until']) - time()) / 60);
            return ['success' => false, 'message' => "Account locked. Try again in {$remaining} minutes"];
        }
        
        // Check if account is active
        if (!$user['is_active']) {
            return ['success' => false, 'message' => 'Account is deactivated. Please contact administrator.'];
        }
        
        // Verify password
        if (!password_verify($password, $user['password_hash'])) {
            $this->incrementLoginAttempts($user['id'], $user['login_attempts']);
            $attemptsLeft = MAX_LOGIN_ATTEMPTS - ($user['login_attempts'] + 1);
            if ($attemptsLeft > 0) {
                return ['success' => false, 'message' => "Invalid email or password. {$attemptsLeft} attempts remaining."];
            }
            return ['success' => false, 'message' => 'Invalid email or password'];
        }
        
        // Clear any existing sessions for this user (single session per user)
        $this->clearUserSessions($user['id']);
        
        // Reset login attempts and update last login
        $stmt = $this->db->prepare("
            UPDATE users SET login_attempts = 0, locked_until = NULL, last_login = NOW()
            WHERE id = ?
        ");
        $stmt->execute([$user['id']]);
        
        // Create new session
        $this->createSession($user);
        
        // Log activity
        $this->logActivity($user['id'], 'login', 'User logged in successfully');
        
        return ['success' => true, 'message' => 'Login successful', 'user' => [
            'id' => $user['id'],
            'username' => $user['username'],
            'email' => $user['email'],
            'full_name' => $user['full_name'],
            'role' => $user['role']
        ]];
    }
    
    /**
     * Clear all sessions for a user
     */
    private function clearUserSessions($userId) {
        $stmt = $this->db->prepare("DELETE FROM user_sessions WHERE user_id = ?");
        $stmt->execute([$userId]);
    }
    
    /**
     * Increment failed login attempts
     */
    private function incrementLoginAttempts($userId, $currentAttempts) {
        $attempts = $currentAttempts + 1;
        $lockedUntil = null;
        
        if ($attempts >= MAX_LOGIN_ATTEMPTS) {
            $lockedUntil = date('Y-m-d H:i:s', time() + LOCKOUT_DURATION);
            $this->logActivity($userId, 'account_locked', 'Account locked due to too many failed login attempts');
        }
        
        $stmt = $this->db->prepare("
            UPDATE users SET login_attempts = ?, locked_until = ? WHERE id = ?
        ");
        $stmt->execute([$attempts, $lockedUntil, $userId]);
    }
    
    /**
     * Create user session
     */
    private function createSession($user) {
        // Ensure session is started
        if (session_status() === PHP_SESSION_NONE) {
            session_start();
        }
        
        // Regenerate session ID to prevent session fixation
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_regenerate_id(true);
        }
        
        // Generate unique session token
        $sessionToken = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', time() + SESSION_LIFETIME);
        
        // Store session in database
        $stmt = $this->db->prepare("
            INSERT INTO user_sessions (user_id, session_token, ip_address, user_agent, expires_at, created_at)
            VALUES (?, ?, ?, ?, ?, NOW())
        ");
        $stmt->execute([
            $user['id'],
            $sessionToken,
            $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0',
            substr($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown', 0, 500),
            $expiresAt
        ]);
        
        // Set session variables
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['email'] = $user['email'];
        $_SESSION['full_name'] = $user['full_name'];
        $_SESSION['role'] = $user['role'];
        $_SESSION['logged_in'] = true;
        $_SESSION['session_token'] = $sessionToken;
        $_SESSION['last_activity'] = time();
        $_SESSION['created'] = time();
        $_SESSION['ip_address'] = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    }
    
    /**
     * Logout user
     */
    public function logout() {
        if (isset($_SESSION['user_id'])) {
            $this->logActivity($_SESSION['user_id'], 'logout', 'User logged out');
            
            // Delete session from database
            if (isset($_SESSION['session_token'])) {
                $stmt = $this->db->prepare("DELETE FROM user_sessions WHERE session_token = ?");
                $stmt->execute([$_SESSION['session_token']]);
            }
        }
        
        // Clear all session variables
        $_SESSION = [];
        
        // Delete session cookie
        if (ini_get("session.use_cookies")) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000,
                $params["path"], $params["domain"],
                $params["secure"], $params["httponly"]
            );
        }
        
        // Destroy session
        session_destroy();
        
        return ['success' => true, 'message' => 'Logged out successfully'];
    }
    
    /**
     * Check if user is logged in
     */
    public function isLoggedIn() {
        // Ensure session is started
        if (session_status() === PHP_SESSION_NONE) {
            $this->initSession();
        }
        
        return isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true && isset($_SESSION['user_id']);
    }
    
    /**
     * Get current user
     */
    public function getCurrentUser() {
        if (!$this->isLoggedIn()) {
            return null;
        }
        
        return [
            'id' => $_SESSION['user_id'],
            'username' => $_SESSION['username'],
            'email' => $_SESSION['email'],
            'full_name' => $_SESSION['full_name'] ?? '',
            'role' => $_SESSION['role']
        ];
    }
    
    /**
     * Check if user has specific role(s)
     */
    public function hasRole($roles) {
        if (!$this->isLoggedIn()) {
            return false;
        }
        
        if (is_string($roles)) {
            $roles = [$roles];
        }
        
        return in_array($_SESSION['role'], $roles);
    }
    
    /**
     * Require authentication - redirect to login if not authenticated
     */
    public function requireAuth($redirectUrl = 'login.php') {
        if (!$this->isLoggedIn()) {
            header('Location: ' . $redirectUrl);
            exit;
        }
    }
    
    /**
     * Require specific role(s)
     */
    public function requireRole($roles, $redirectUrl = 'login.php') {
        $this->requireAuth($redirectUrl);
        
        if (!$this->hasRole($roles)) {
            header('Location: ' . $redirectUrl . '?error=unauthorized');
            exit;
        }
    }
    
    /**
     * Request password reset
     */
    public function requestPasswordReset($email) {
        $stmt = $this->db->prepare("SELECT id, email, full_name FROM users WHERE email = ? AND is_active = TRUE");
        $stmt->execute([$email]);
        $user = $stmt->fetch();
        
        if (!$user) {
            // Don't reveal if email exists
            return ['success' => true, 'message' => 'If the email exists, a reset link will be sent'];
        }
        
        // Generate token
        $token = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', time() + TOKEN_EXPIRY);
        
        // Delete old tokens for this user
        $stmt = $this->db->prepare("DELETE FROM password_resets WHERE user_id = ?");
        $stmt->execute([$user['id']]);
        
        // Insert new token
        $stmt = $this->db->prepare("
            INSERT INTO password_resets (user_id, token, expires_at, created_at) 
            VALUES (?, ?, ?, NOW())
        ");
        $stmt->execute([$user['id'], hash('sha256', $token), $expiresAt]);
        
        $this->logActivity($user['id'], 'password_reset_request', 'Password reset requested');
        
        // In production, send email here
        // $resetLink = SITE_URL . "/admin/reset-password.php?token=" . $token;
        
        // In production, send email with reset link instead of returning token
        // $resetLink = SITE_URL . "/admin/reset-password.php?token=" . $token;
        // mail($user['email'], 'Password Reset', "Click here to reset: $resetLink");
        
        return [
            'success' => true, 
            'message' => 'If the email exists, a reset link will be sent'
        ];
    }
    
    /**
     * Reset password with token
     */
    public function resetPassword($token, $newPassword) {
        if (strlen($newPassword) < PASSWORD_MIN_LENGTH) {
            return ['success' => false, 'message' => 'Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters'];
        }
        
        $hashedToken = hash('sha256', $token);
        
        $stmt = $this->db->prepare("
            SELECT pr.id, pr.user_id, pr.expires_at
            FROM password_resets pr
            WHERE pr.token = ? AND pr.used = FALSE AND pr.expires_at > NOW()
        ");
        $stmt->execute([$hashedToken]);
        $reset = $stmt->fetch();
        
        if (!$reset) {
            return ['success' => false, 'message' => 'Invalid or expired reset token'];
        }
        
        // Update password
        $passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $this->db->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
        $stmt->execute([$passwordHash, $reset['user_id']]);
        
        // Mark token as used
        $stmt = $this->db->prepare("UPDATE password_resets SET used = TRUE WHERE id = ?");
        $stmt->execute([$reset['id']]);
        
        // Clear all sessions for this user
        $this->clearUserSessions($reset['user_id']);
        
        $this->logActivity($reset['user_id'], 'password_reset', 'Password was reset successfully');
        
        return ['success' => true, 'message' => 'Password reset successfully. Please login with your new password.'];
    }
    
    /**
     * Change password (for logged in users)
     */
    public function changePassword($currentPassword, $newPassword) {
        if (!$this->isLoggedIn()) {
            return ['success' => false, 'message' => 'Not authenticated'];
        }
        
        $stmt = $this->db->prepare("SELECT password_hash FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $user = $stmt->fetch();
        
        if (!password_verify($currentPassword, $user['password_hash'])) {
            return ['success' => false, 'message' => 'Current password is incorrect'];
        }
        
        if (strlen($newPassword) < PASSWORD_MIN_LENGTH) {
            return ['success' => false, 'message' => 'Password must be at least ' . PASSWORD_MIN_LENGTH . ' characters'];
        }
        
        $passwordHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $this->db->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
        $stmt->execute([$passwordHash, $_SESSION['user_id']]);
        
        $this->logActivity($_SESSION['user_id'], 'password_change', 'Password was changed');
        
        return ['success' => true, 'message' => 'Password changed successfully'];
    }
    
    /**
     * Log activity
     */
    private function logActivity($userId, $action, $description) {
        try {
            $stmt = $this->db->prepare("
                INSERT INTO activity_logs (user_id, action, description, ip_address, user_agent, created_at)
                VALUES (?, ?, ?, ?, ?, NOW())
            ");
            $stmt->execute([
                $userId,
                $action,
                $description,
                $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0',
                substr($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown', 0, 500)
            ]);
        } catch (PDOException $e) {
            error_log("Failed to log activity: " . $e->getMessage());
        }
    }
    
    /**
     * Clean up expired sessions (call periodically)
     */
    public function cleanupExpiredSessions() {
        $stmt = $this->db->prepare("DELETE FROM user_sessions WHERE expires_at < NOW()");
        $stmt->execute();
        
        $stmt = $this->db->prepare("DELETE FROM password_resets WHERE expires_at < NOW() OR used = TRUE");
        $stmt->execute();
    }
}
