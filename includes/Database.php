<?php
/**
 * Database Connection Class
 * Singleton pattern for database connection
 */

if (!defined('SECURE_ACCESS')) {
    define('SECURE_ACCESS', true);
}
require_once __DIR__ . '/config.php';

class Database {
    private static $instance = null;
    private $pdo;
    
    private function __construct() {
        try {
            $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
            
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES " . DB_CHARSET
            ];
            
            $this->pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
            
        } catch (PDOException $e) {
            error_log("Database connection failed: " . $e->getMessage());
            
            // Show helpful error message
            $errorMsg = "Database connection failed. ";
            
            if (strpos($e->getMessage(), "Unknown database") !== false) {
                $errorMsg .= "The database '" . DB_NAME . "' does not exist. Please create it first by running the SQL file in database/setup.sql";
            } elseif (strpos($e->getMessage(), "Access denied") !== false) {
                $errorMsg .= "Access denied. Please check your database username and password in includes/config.php";
            } elseif (strpos($e->getMessage(), "Connection refused") !== false) {
                $errorMsg .= "Connection refused. Please make sure MySQL server is running.";
            } else {
                $errorMsg .= "Error: " . $e->getMessage();
            }
            
            throw new Exception($errorMsg);
        }
    }
    
    public static function getInstance() {
        if (self::$instance === null) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    public function getConnection() {
        return $this->pdo;
    }
    
    // Prevent cloning
    private function __clone() {}
    
    // Prevent unserialization
    public function __wakeup() {
        throw new Exception("Cannot unserialize singleton");
    }
}
