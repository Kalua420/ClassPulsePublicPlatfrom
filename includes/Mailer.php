<?php
/**
 * SMTP Mailer Class
 * Sends emails using SMTP with SSL/TLS
 * Configuration fetched from database site_settings table
 */

if (!defined('SECURE_ACCESS')) {
    die('Direct access not permitted');
}

require_once __DIR__ . '/Database.php';

class Mailer {
    private $host;
    private $port;
    private $username;
    private $password;
    private $from;
    private $fromName;
    private $encryption;
    private $socket;
    private $debug = false;
    private $settingsLoaded = false;
    
    public function __construct() {
        $this->loadSettings();
    }
    
    /**
     * Load SMTP settings from database
     */
    private function loadSettings() {
        try {
            $db = Database::getInstance()->getConnection();
            
            $smtpSettings = [
                'smtp_host', 'smtp_port', 'smtp_user', 'smtp_pass',
                'smtp_from', 'smtp_from_name', 'smtp_encryption',
                'site_name'
            ];
            
            $placeholders = implode(',', array_fill(0, count($smtpSettings), '?'));
            $stmt = $db->prepare("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ($placeholders)");
            $stmt->execute($smtpSettings);
            
            $settings = [];
            while ($row = $stmt->fetch()) {
                $settings[$row['setting_key']] = $row['setting_value'];
            }
            
            // Set SMTP configuration from database
            $this->host = $settings['smtp_host'] ?? 'localhost';
            $this->port = intval($settings['smtp_port'] ?? 465);
            $this->username = $settings['smtp_user'] ?? '';
            $this->password = $settings['smtp_pass'] ?? '';
            $this->from = $settings['smtp_from'] ?? ($settings['site_email'] ?? 'noreply@example.com');
            $this->fromName = $settings['smtp_from_name'] ?? ($settings['site_name'] ?? 'ClassPulse');
            $this->encryption = $settings['smtp_encryption'] ?? 'ssl';
            
            $this->settingsLoaded = true;
            
        } catch (Exception $e) {
            error_log("Mailer: Failed to load settings from database: " . $e->getMessage());
            // Fallback to environment variables if database fails
            $this->loadFromEnv();
        }
    }
    
    /**
     * Fallback: Load settings from environment variables
     */
    private function loadFromEnv() {
        $this->host = getenv('SMTP_HOST') ?: 'localhost';
        $this->port = intval(getenv('SMTP_PORT') ?: 465);
        $this->username = getenv('SMTP_USER') ?: '';
        $this->password = getenv('SMTP_PASS') ?: '';
        $this->from = getenv('SMTP_FROM') ?: (getenv('ADMIN_EMAIL') ?: 'noreply@example.com');
        $this->fromName = getenv('SMTP_FROM_NAME') ?: (defined('SITE_NAME') ? SITE_NAME : 'ClassPulse');
        $this->encryption = getenv('SMTP_ENCRYPTION') ?: 'ssl';
    }
    
    /**
     * Check if SMTP is properly configured
     */
    public function isConfigured() {
        return !empty($this->host) && !empty($this->username) && !empty($this->password);
    }
    
    /**
     * Get current SMTP configuration (for admin display, password masked)
     */
    public function getConfig() {
        return [
            'host' => $this->host,
            'port' => $this->port,
            'username' => $this->username,
            'password' => $this->password ? '********' : '',
            'from' => $this->from,
            'from_name' => $this->fromName,
            'encryption' => $this->encryption,
            'configured' => $this->isConfigured()
        ];
    }
    
    /**
     * Send email via SMTP
     */
    public function send($to, $subject, $htmlBody, $textBody = '') {
        if (!$this->isConfigured()) {
            error_log("Mailer: SMTP not configured");
            return false;
        }
        
        if (empty($textBody)) {
            $textBody = strip_tags($htmlBody);
        }
        
        try {
            // Determine connection protocol based on encryption setting
            $protocol = ($this->encryption === 'ssl') ? 'ssl' : 'tcp';
            
            // Connect to SMTP server
            $context = stream_context_create([
                'ssl' => [
                    'verify_peer' => true,
                    'verify_peer_name' => true,
                    'allow_self_signed' => false
                ]
            ]);
            
            $this->socket = stream_socket_client(
                "{$protocol}://{$this->host}:{$this->port}",
                $errno,
                $errstr,
                30,
                STREAM_CLIENT_CONNECT,
                $context
            );
            
            if (!$this->socket) {
                throw new Exception("Failed to connect: $errstr ($errno)");
            }
            
            $this->getResponse(); // Get greeting
            
            // EHLO
            $this->sendCommand("EHLO " . gethostname());
            
            // STARTTLS for TLS encryption (port 587)
            if ($this->encryption === 'tls') {
                $this->sendCommand("STARTTLS", 220);
                stream_socket_enable_crypto($this->socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
                $this->sendCommand("EHLO " . gethostname());
            }
            
            // AUTH LOGIN
            $this->sendCommand("AUTH LOGIN");
            $this->sendCommand(base64_encode($this->username));
            $this->sendCommand(base64_encode($this->password));
            
            // MAIL FROM
            $this->sendCommand("MAIL FROM:<{$this->from}>");
            
            // RCPT TO
            $this->sendCommand("RCPT TO:<{$to}>");
            
            // DATA
            $this->sendCommand("DATA", 354);
            
            // Build message
            $boundary = md5(uniqid(time()));
            $siteUrl = defined('SITE_URL') ? SITE_URL : 'https://classpulse.co.in';
            
            $headers = "From: {$this->fromName} <{$this->from}>\r\n";
            $headers .= "To: {$to}\r\n";
            $headers .= "Subject: {$subject}\r\n";
            $headers .= "MIME-Version: 1.0\r\n";
            $headers .= "Content-Type: multipart/alternative; boundary=\"{$boundary}\"\r\n";
            $headers .= "Date: " . date('r') . "\r\n";
            $headers .= "Message-ID: <" . md5(uniqid()) . "@" . parse_url($siteUrl, PHP_URL_HOST) . ">\r\n";
            
            $message = $headers . "\r\n";
            $message .= "--{$boundary}\r\n";
            $message .= "Content-Type: text/plain; charset=UTF-8\r\n";
            $message .= "Content-Transfer-Encoding: 7bit\r\n\r\n";
            $message .= $textBody . "\r\n\r\n";
            $message .= "--{$boundary}\r\n";
            $message .= "Content-Type: text/html; charset=UTF-8\r\n";
            $message .= "Content-Transfer-Encoding: 7bit\r\n\r\n";
            $message .= $htmlBody . "\r\n\r\n";
            $message .= "--{$boundary}--\r\n";
            
            // Send message (escape dots at start of lines)
            $message = str_replace("\r\n.", "\r\n..", $message);
            fwrite($this->socket, $message);
            
            // End DATA
            $this->sendCommand("\r\n.", 250);
            
            // QUIT
            $this->sendCommand("QUIT", 221);
            
            fclose($this->socket);
            
            return true;
            
        } catch (Exception $e) {
            error_log("SMTP Error: " . $e->getMessage());
            if ($this->socket) {
                fclose($this->socket);
            }
            return false;
        }
    }
    
    /**
     * Send SMTP command and check response
     */
    private function sendCommand($command, $expectedCode = 250) {
        fwrite($this->socket, $command . "\r\n");
        $response = $this->getResponse();
        
        $code = intval(substr($response, 0, 3));
        
        if ($code !== $expectedCode && $code !== 235 && $code !== 334) {
            throw new Exception("SMTP Error: $response");
        }
        
        return $response;
    }
    
    /**
     * Get SMTP server response
     */
    private function getResponse() {
        $response = '';
        while ($line = fgets($this->socket, 515)) {
            $response .= $line;
            if (substr($line, 3, 1) === ' ') {
                break;
            }
        }
        
        if ($this->debug) {
            error_log("SMTP Response: " . trim($response));
        }
        
        return $response;
    }
    
    /**
     * Test SMTP connection
     */
    public function testConnection() {
        if (!$this->isConfigured()) {
            return ['success' => false, 'message' => 'SMTP not configured'];
        }
        
        try {
            $protocol = ($this->encryption === 'ssl') ? 'ssl' : 'tcp';
            
            $context = stream_context_create([
                'ssl' => [
                    'verify_peer' => true,
                    'verify_peer_name' => true,
                    'allow_self_signed' => false
                ]
            ]);
            
            $this->socket = stream_socket_client(
                "{$protocol}://{$this->host}:{$this->port}",
                $errno,
                $errstr,
                10,
                STREAM_CLIENT_CONNECT,
                $context
            );
            
            if (!$this->socket) {
                return ['success' => false, 'message' => "Connection failed: $errstr"];
            }
            
            $greeting = $this->getResponse();
            $this->sendCommand("EHLO " . gethostname());
            
            if ($this->encryption === 'tls') {
                $this->sendCommand("STARTTLS", 220);
                stream_socket_enable_crypto($this->socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
                $this->sendCommand("EHLO " . gethostname());
            }
            
            $this->sendCommand("AUTH LOGIN");
            $this->sendCommand(base64_encode($this->username));
            $this->sendCommand(base64_encode($this->password));
            
            $this->sendCommand("QUIT", 221);
            fclose($this->socket);
            
            return ['success' => true, 'message' => 'SMTP connection successful'];
            
        } catch (Exception $e) {
            if ($this->socket) {
                fclose($this->socket);
            }
            return ['success' => false, 'message' => $e->getMessage()];
        }
    }
    
    /**
     * Send password reset email
     */
    public function sendPasswordReset($to, $name, $resetLink) {
        $siteName = $this->fromName ?: 'ClassPulse';
        $subject = $siteName . " - Password Reset Request";
        
        $html = $this->getPasswordResetTemplate($name, $resetLink, $siteName);
        
        return $this->send($to, $subject, $html);
    }
    
    /**
     * Get password reset email template
     */
    private function getPasswordResetTemplate($name, $resetLink, $siteName) {
        return "
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
                .header h1 { margin: 0; font-size: 28px; }
                .content { background: #f9fafb; padding: 30px; border: 1px solid #e5e7eb; }
                .button { display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 14px 35px; text-decoration: none; border-radius: 8px; margin: 25px 0; font-weight: bold; }
                .link-box { background: #e5e7eb; padding: 12px; border-radius: 6px; word-break: break-all; font-size: 14px; margin: 15px 0; }
                .footer { text-align: center; color: #666; font-size: 12px; padding: 20px; background: #f3f4f6; border-radius: 0 0 8px 8px; }
                .warning { color: #dc2626; font-weight: bold; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h1>" . htmlspecialchars($siteName) . "</h1>
                </div>
                <div class='content'>
                    <h2 style='color: #1f2937; margin-top: 0;'>Password Reset Request</h2>
                    <p>Hello " . htmlspecialchars($name) . ",</p>
                    <p>We received a request to reset your password for your " . htmlspecialchars($siteName) . " admin account.</p>
                    <p>Click the button below to create a new password:</p>
                    <p style='text-align: center;'>
                        <a href='{$resetLink}' class='button'>Reset Password</a>
                    </p>
                    <p>Or copy and paste this link in your browser:</p>
                    <div class='link-box'>{$resetLink}</div>
                    <p class='warning'>This link will expire in 1 hour.</p>
                    <p>If you didn't request this password reset, please ignore this email. Your password will remain unchanged.</p>
                </div>
                <div class='footer'>
                    <p>&copy; " . date('Y') . " " . htmlspecialchars($siteName) . ". All rights reserved.</p>
                    <p>This is an automated message, please do not reply.</p>
                </div>
            </div>
        </body>
        </html>";
    }
}
