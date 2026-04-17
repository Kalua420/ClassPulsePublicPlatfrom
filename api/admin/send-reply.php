<?php
/**
 * Send Reply API
 * Sends email replies to contact form messages
 */

define('SECURE_ACCESS', true);
require_once '../../includes/config.php';
require_once '../../includes/Database.php';
require_once '../../includes/Auth.php';
require_once '../../includes/Mailer.php';
require_once '../../includes/cors.php';

header('Content-Type: application/json');

// Check authentication
$auth = new Auth();
if (!$auth->isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

// Validate required fields
$required = ['to_email', 'subject', 'message'];
foreach ($required as $field) {
    if (empty($input[$field])) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => "Missing required field: $field"]);
        exit;
    }
}

$toEmail = filter_var($input['to_email'], FILTER_VALIDATE_EMAIL);
if (!$toEmail) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email address']);
    exit;
}

$toName = $input['to_name'] ?? '';
$subject = trim($input['subject']);
$message = trim($input['message']);
$messageId = $input['message_id'] ?? 0;
$demoId = $input['demo_id'] ?? 0;

try {
    // Get site settings for email configuration
    $db = Database::getInstance()->getConnection();
    $stmt = $db->query("SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN ('site_name', 'smtp_from', 'smtp_from_name')");
    $settings = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $settings[$row['setting_key']] = $row['setting_value'];
    }
    
    $siteName = $settings['site_name'] ?? 'ClassPulse';
    
    // Build HTML email
    $htmlMessage = buildReplyEmail($toName, $message, $siteName);
    $textMessage = strip_tags(str_replace(['<br>', '<br/>', '<br />'], "\n", $message));
    
    // Send email using Mailer
    $mailer = new Mailer();
    
    // Check if SMTP is configured
    if (!$mailer->isConfigured()) {
        echo json_encode(['success' => false, 'message' => 'SMTP is not configured. Please configure SMTP settings first.']);
        exit;
    }
    
    $result = $mailer->send($toEmail, $subject, $htmlMessage, $textMessage);
    
    if ($result) {
        // Save the reply to database
        try {
            $user = $auth->getCurrentUser();
            $userId = $user['id'] ?? 0;
            
            // Ensure message_replies table exists
            $tableCheck = $db->query("SHOW TABLES LIKE 'message_replies'");
            if ($tableCheck->rowCount() === 0) {
                $db->exec("
                    CREATE TABLE IF NOT EXISTS message_replies (
                        id INT AUTO_INCREMENT PRIMARY KEY,
                        message_id INT DEFAULT 0,
                        demo_id INT DEFAULT 0,
                        recipient_email VARCHAR(255) NOT NULL,
                        recipient_name VARCHAR(255),
                        subject VARCHAR(500) NOT NULL,
                        body TEXT NOT NULL,
                        sent_by INT,
                        sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        INDEX idx_message_id (message_id),
                        INDEX idx_demo_id (demo_id),
                        INDEX idx_recipient_email (recipient_email)
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
                ");
            } else {
                // Check if demo_id column exists, add if not
                $colCheck = $db->query("SHOW COLUMNS FROM message_replies LIKE 'demo_id'");
                if ($colCheck->rowCount() === 0) {
                    $db->exec("ALTER TABLE message_replies ADD COLUMN demo_id INT DEFAULT 0 AFTER message_id, ADD INDEX idx_demo_id (demo_id)");
                }
            }
            
            // Insert the reply record
            $stmt = $db->prepare("INSERT INTO message_replies (message_id, demo_id, recipient_email, recipient_name, subject, body, sent_by, sent_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())");
            $stmt->execute([$messageId, $demoId, $toEmail, $toName, $subject, $message, $userId]);
            
        } catch (Exception $logError) {
            // Logging failed but email was sent, so we still return success
            error_log("Reply log error: " . $logError->getMessage());
        }
        
        echo json_encode(['success' => true, 'message' => 'Reply sent successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to send email. Please check SMTP settings.']);
    }
    
} catch (Exception $e) {
    error_log("Send reply error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
}

/**
 * Build HTML email template for reply
 */
function buildReplyEmail($recipientName, $message, $siteName) {
    // Message already contains greeting from frontend template, so just use it directly
    $messageHtml = nl2br(htmlspecialchars($message));
    
    return <<<HTML
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f4f7fa;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f7fa;">
        <tr>
            <td>
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#ffffff;">
                    <!-- Header -->
                    <tr>
                        <td style="background:linear-gradient(135deg,#6366f1 0%,#8b5cf6 100%);padding:28px 24px;text-align:center;">
                            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">{$siteName}</h1>
                        </td>
                    </tr>
                    
                    <!-- Body -->
                    <tr>
                        <td style="padding:32px 24px;background-color:#ffffff;">
                            <div style="color:#374151;font-size:15px;line-height:1.8;">
                                {$messageHtml}
                            </div>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#f8fafc;padding:20px 24px;text-align:center;border-top:1px solid #e5e7eb;">
                            <p style="margin:0;color:#9ca3af;font-size:12px;">
                                This email was sent from {$siteName}
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
HTML;
}
