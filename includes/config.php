<?php
/**
 * Database Configuration
 * Update these values with your database credentials
 */

// Prevent direct access
if (!defined('SECURE_ACCESS')) {
    die('Direct access not permitted');
}

// Load environment variables from .env file if exists
$envFile = __DIR__ . '/../.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        // Skip comment lines (lines starting with #)
        $trimmedLine = trim($line);
        if (empty($trimmedLine) || $trimmedLine[0] === '#') continue;
        
        if (strpos($line, '=') !== false) {
            list($key, $value) = explode('=', $line, 2);
            $key = trim($key);
            $value = trim($value);
            
            // Remove surrounding quotes if present
            if ((substr($value, 0, 1) === '"' && substr($value, -1) === '"') ||
                (substr($value, 0, 1) === "'" && substr($value, -1) === "'")) {
                $value = substr($value, 1, -1);
            }
            
            if (!getenv($key)) {
                putenv("$key=$value");
                $_ENV[$key] = $value;
            }
        }
    }
}

// Database Configuration (from environment variables)
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'classpulse');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('DB_CHARSET', 'utf8mb4');

// Upload Configuration
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('SCREENSHOTS_DIR', UPLOAD_DIR . 'screenshots/');

// Site Configuration
define('SITE_NAME', 'ClassPulse');
define('SITE_URL', getenv('SITE_URL') ?: 'https://classpulse.co.in');
define('ADMIN_EMAIL', getenv('ADMIN_EMAIL') ?: 'admin@classpulse.co.in');

// Security Configuration
define('SESSION_LIFETIME', 7200); // 2 hours in seconds
define('MAX_LOGIN_ATTEMPTS', 5); // Lock account after 5 failed attempts
define('LOCKOUT_DURATION', 1800); // 30 minutes lockout
define('PASSWORD_MIN_LENGTH', 8);

// Token Configuration
define('TOKEN_EXPIRY', 3600); // 1 hour for password reset tokens

// File Upload Configuration
define('UPLOAD_MAX_SIZE', 5 * 1024 * 1024); // 5MB
define('ALLOWED_EXTENSIONS', ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf']);

// Error Reporting - disabled in production
error_reporting(0);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/../logs/error.log');

// Timezone
date_default_timezone_set('UTC');

// CORS Configuration
define('ALLOWED_ORIGINS', getenv('ALLOWED_ORIGINS') ?: 'https://classpulse.co.in');
