<?php
/**
 * CSRF Token API
 * Returns a CSRF token for form submissions
 */

define('SECURE_ACCESS', true);
require_once __DIR__ . '/../includes/cors.php';
require_once __DIR__ . '/../includes/csrf.php';

header('Content-Type: application/json');

echo json_encode([
    'success' => true,
    'token' => CSRF::generateToken()
]);
