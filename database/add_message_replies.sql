-- Message Replies Table
-- Stores all replies sent to contact messages and demo requests

CREATE TABLE IF NOT EXISTS message_replies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    message_id INT DEFAULT 0 COMMENT 'Reference to contact_messages.id',
    demo_id INT DEFAULT 0 COMMENT 'Reference to demo_requests.id',
    recipient_email VARCHAR(255) NOT NULL,
    recipient_name VARCHAR(255),
    subject VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    sent_by INT COMMENT 'Admin user ID who sent the reply',
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_message_id (message_id),
    INDEX idx_demo_id (demo_id),
    INDEX idx_recipient_email (recipient_email),
    INDEX idx_sent_at (sent_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- If table already exists, add demo_id column
-- ALTER TABLE message_replies ADD COLUMN demo_id INT DEFAULT 0 AFTER message_id, ADD INDEX idx_demo_id (demo_id);
