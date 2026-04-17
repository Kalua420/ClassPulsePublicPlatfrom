<?php
define('SECURE_ACCESS', true);
require_once __DIR__ . '/../../includes/cors.php';
require_once __DIR__ . '/../../includes/csrf.php';
require_once __DIR__ . '/../../includes/Database.php';
require_once __DIR__ . '/../../includes/Auth.php';

header('Content-Type: application/json');

$auth = new Auth();
$action = $_GET['action'] ?? '';

switch ($action) {
    case 'check':
        if ($auth->isLoggedIn()) {
            echo json_encode([
                'authenticated' => true,
                'user' => [
                    'id' => $_SESSION['user_id'],
                    'username' => $_SESSION['username'],
                    'email' => $_SESSION['email'],
                    'full_name' => $_SESSION['full_name'],
                    'role' => $_SESSION['role']
                ]
            ]);
        } else {
            echo json_encode(['authenticated' => false]);
        }
        break;
        
    case 'login':
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            echo json_encode(['success' => false, 'message' => 'Invalid request method']);
            break;
        }
        
        $email = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';
        
        if (empty($email) || empty($password)) {
            echo json_encode(['success' => false, 'message' => 'Email and password are required']);
            break;
        }
        
        $result = $auth->login($email, $password);
        echo json_encode($result);
        break;
        
    case 'logout':
        $auth->logout();
        echo json_encode(['success' => true, 'message' => 'Logged out successfully']);
        break;
        
    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
}
