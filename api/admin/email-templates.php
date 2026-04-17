<?php
/**
 * Email Templates API
 * Manage email templates and send marketing emails
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../../includes/cors.php';
require_once __DIR__ . '/../../includes/Database.php';
require_once __DIR__ . '/../../includes/Auth.php';
require_once __DIR__ . '/../../includes/Mailer.php';

header('Content-Type: application/json');

$auth = new Auth();
if (!$auth->isLoggedIn()) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$db = Database::getInstance()->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Get all templates or single template
        $id = $_GET['id'] ?? null;
        
        if ($id) {
            $stmt = $db->prepare("SELECT * FROM email_templates WHERE id = ?");
            $stmt->execute([$id]);
            $template = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($template) {
                echo json_encode(['success' => true, 'data' => $template]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Template not found']);
            }
        } else {
            $stmt = $db->query("SELECT id, name, subject, description, is_default, created_at FROM email_templates ORDER BY is_default DESC, created_at DESC");
            $templates = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(['success' => true, 'data' => $templates]);
        }
        break;
        
    case 'POST':
        $input = json_decode(file_get_contents('php://input'), true);
        $action = $input['action'] ?? 'create';
        
        if ($action === 'send') {
            // Send email to recipient
            $templateId = $input['template_id'] ?? null;
            $recipientEmail = trim($input['recipient_email'] ?? '');
            $recipientName = trim($input['recipient_name'] ?? '');
            $institutionName = trim($input['institution_name'] ?? '');
            $customSubject = trim($input['custom_subject'] ?? '');
            
            if (!$templateId || !$recipientEmail) {
                echo json_encode(['success' => false, 'message' => 'Template ID and recipient email are required']);
                break;
            }
            
            if (!filter_var($recipientEmail, FILTER_VALIDATE_EMAIL)) {
                echo json_encode(['success' => false, 'message' => 'Invalid email address']);
                break;
            }
            
            // Get template
            $stmt = $db->prepare("SELECT * FROM email_templates WHERE id = ?");
            $stmt->execute([$templateId]);
            $template = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$template) {
                echo json_encode(['success' => false, 'message' => 'Template not found']);
                break;
            }
            
            // Replace placeholders
            $htmlContent = $template['html_content'];
            $subject = $customSubject ?: $template['subject'];
            
            $replacements = [
                '{{RECIPIENT_NAME}}' => $recipientName ?: 'Sir/Madam',
                '{{INSTITUTION_NAME}}' => $institutionName ?: 'your institution',
            ];
            
            foreach ($replacements as $placeholder => $value) {
                $htmlContent = str_replace($placeholder, htmlspecialchars($value), $htmlContent);
                $subject = str_replace($placeholder, $value, $subject);
            }
            
            // Send email
            $mailer = new Mailer();
            
            if (!$mailer->isConfigured()) {
                echo json_encode(['success' => false, 'message' => 'SMTP is not configured. Please configure SMTP settings first.']);
                break;
            }
            
            $sent = $mailer->send($recipientEmail, $subject, $htmlContent);
            
            // Log the campaign
            $stmt = $db->prepare("INSERT INTO email_campaigns (template_id, recipient_email, recipient_name, institution_name, subject, status, sent_at) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $templateId,
                $recipientEmail,
                $recipientName,
                $institutionName,
                $subject,
                $sent ? 'sent' : 'failed',
                $sent ? date('Y-m-d H:i:s') : null
            ]);
            
            if ($sent) {
                echo json_encode(['success' => true, 'message' => 'Email sent successfully to ' . $recipientEmail]);
            } else {
                echo json_encode(['success' => false, 'message' => 'Failed to send email. Please check SMTP settings.']);
            }
        } else {
            // Create new template
            $name = trim($input['name'] ?? '');
            $subject = trim($input['subject'] ?? '');
            $htmlContent = $input['html_content'] ?? '';
            $description = trim($input['description'] ?? '');
            
            if (!$name || !$subject || !$htmlContent) {
                echo json_encode(['success' => false, 'message' => 'Name, subject, and content are required']);
                break;
            }
            
            $stmt = $db->prepare("INSERT INTO email_templates (name, subject, html_content, description) VALUES (?, ?, ?, ?)");
            $stmt->execute([$name, $subject, $htmlContent, $description]);
            
            echo json_encode(['success' => true, 'message' => 'Template created successfully', 'id' => $db->lastInsertId()]);
        }
        break;
        
    case 'PUT':
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? null;
        
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'Template ID is required']);
            break;
        }
        
        $name = trim($input['name'] ?? '');
        $subject = trim($input['subject'] ?? '');
        $htmlContent = $input['html_content'] ?? '';
        $description = trim($input['description'] ?? '');
        
        if (!$name || !$subject || !$htmlContent) {
            echo json_encode(['success' => false, 'message' => 'Name, subject, and content are required']);
            break;
        }
        
        $stmt = $db->prepare("UPDATE email_templates SET name = ?, subject = ?, html_content = ?, description = ? WHERE id = ?");
        $stmt->execute([$name, $subject, $htmlContent, $description, $id]);
        
        echo json_encode(['success' => true, 'message' => 'Template updated successfully']);
        break;
        
    case 'DELETE':
        $id = $_GET['id'] ?? null;
        
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'Template ID is required']);
            break;
        }
        
        // Check if it's the default template
        $stmt = $db->prepare("SELECT is_default FROM email_templates WHERE id = ?");
        $stmt->execute([$id]);
        $template = $stmt->fetch();
        
        if ($template && $template['is_default']) {
            echo json_encode(['success' => false, 'message' => 'Cannot delete the default template']);
            break;
        }
        
        $stmt = $db->prepare("DELETE FROM email_templates WHERE id = ?");
        $stmt->execute([$id]);
        
        echo json_encode(['success' => true, 'message' => 'Template deleted successfully']);
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid method']);
}
