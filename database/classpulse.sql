-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: classpulse
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `description` text,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_action` (`action`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `activity_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=122 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,1,'account_locked','Account locked due to too many failed login attempts','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 09:44:00'),(2,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-22 09:57:11'),(3,1,'logout','User logged out','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-22 09:57:11'),(4,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 09:59:12'),(5,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 09:59:12'),(6,1,'login','User logged in successfully','0.0.0.0','Unknown','2025-12-22 09:59:41'),(7,1,'login','User logged in successfully','0.0.0.0','Unknown','2025-12-22 10:00:01'),(8,1,'login','User logged in successfully','0.0.0.0','Unknown','2025-12-22 10:00:51'),(9,1,'login','User logged in successfully','0.0.0.0','Unknown','2025-12-22 10:01:09'),(10,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:01:52'),(11,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:01:52'),(12,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:02:13'),(13,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:02:13'),(14,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:02:24'),(15,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:02:24'),(16,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:02:30'),(17,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:02:30'),(18,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:02:46'),(19,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:02:46'),(20,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:04:12'),(21,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:04:12'),(22,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:04:21'),(23,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:04:30'),(24,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:04:30'),(25,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:04:32'),(26,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:04:39'),(27,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:04:39'),(28,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:51'),(29,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:51'),(30,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:56'),(31,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:57'),(32,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:57'),(33,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:58'),(34,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:58'),(35,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:59'),(36,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:59'),(37,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:59'),(38,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:59'),(39,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:59'),(40,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:05:59'),(41,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:00'),(42,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:00'),(43,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:00'),(44,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:00'),(45,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:01'),(46,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:01'),(47,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:01'),(48,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:01'),(49,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:01'),(50,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:01'),(51,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:02'),(52,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:02'),(53,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:02'),(54,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:02'),(55,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:02'),(56,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:03'),(57,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:03'),(58,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:03'),(59,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:03'),(60,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:03'),(61,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:04'),(62,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:04'),(63,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:04'),(64,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:04'),(65,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:06'),(66,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:06'),(67,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:09'),(68,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:09'),(69,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:10'),(70,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:10'),(71,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:11'),(72,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:11'),(73,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:11'),(74,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:11'),(75,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:16'),(76,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:29'),(77,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:29'),(78,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:44'),(79,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:06:44'),(80,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 10:07:54'),(81,1,'logout','User logged out','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 10:07:54'),(82,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:21'),(83,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:22'),(84,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:22'),(85,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:24'),(86,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:24'),(87,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:25'),(88,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:25'),(89,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:25'),(90,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:25'),(91,1,'logout','User logged out','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:25'),(92,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 10:09:25'),(93,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 10:09:49'),(94,1,'logout','User logged out','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 10:09:53'),(95,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 10:11:09'),(96,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 10:11:11'),(97,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 10:11:12'),(98,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 10:11:13'),(99,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 12:13:33'),(100,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-22 15:26:45'),(101,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-22 15:52:10'),(102,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:146.0) Gecko/20100101 Firefox/146.0','2025-12-22 15:53:11'),(103,1,'logout','User logged out','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-22 15:55:54'),(104,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-23 11:37:30'),(105,1,'logout','User logged out','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-23 11:41:53'),(106,1,'password_reset_request','Password reset email sent','::1',NULL,'2025-12-23 11:43:49'),(107,1,'password_reset_request','Password reset email sent','::1',NULL,'2025-12-23 11:44:55'),(108,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-23 11:47:49'),(109,1,'logout','User logged out','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-23 11:47:51'),(110,1,'password_reset_request','Password reset email sent','::1',NULL,'2025-12-23 11:48:24'),(111,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-23 12:16:40'),(112,1,'logout','User logged out','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-23 12:16:45'),(113,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-23 12:17:56'),(114,1,'logout','User logged out','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36','2025-12-23 12:18:03'),(115,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-24 13:14:33'),(116,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-31 11:37:04'),(117,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-31 13:45:55'),(118,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-31 15:47:35'),(119,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-31 16:39:22'),(120,1,'login','User logged in successfully','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-31 16:39:22'),(121,1,'login','User logged in successfully','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-31 19:15:45');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contact_messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `is_read` tinyint(1) DEFAULT '0',
  `replied_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email` (`email`),
  KEY `idx_is_read` (`is_read`),
  KEY `idx_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_messages`
--

LOCK TABLES `contact_messages` WRITE;
/*!40000 ALTER TABLE `contact_messages` DISABLE KEYS */;
INSERT INTO `contact_messages` VALUES (1,'Tutu Kumar','tutu@gmail.com','Hello','NIce to meet you',1,NULL,'2025-12-22 11:52:37','2025-12-22 11:52:44'),(2,'Gaurav Kumar','hello@hello.com','Nice To Meet You','Its my life',1,NULL,'2025-12-22 16:15:49','2025-12-22 16:16:06'),(3,'Gaurav Kumar','tutuk4@gmail.com','I Want a Demo','Would you like to show us some demo, waiting in north lakhimpur college',1,NULL,'2025-12-31 20:10:17','2025-12-31 20:10:48');
/*!40000 ALTER TABLE `contact_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `demo_requests`
--

DROP TABLE IF EXISTS `demo_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `demo_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `institution` varchar(200) DEFAULT NULL,
  `students_count` varchar(50) DEFAULT NULL,
  `service` enum('classpulse','classpulse-trial','web','android','custom') NOT NULL,
  `message` text,
  `status` enum('pending','contacted','demo_scheduled','completed','cancelled') DEFAULT 'pending',
  `notes` text,
  `assigned_to` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `assigned_to` (`assigned_to`),
  KEY `idx_email` (`email`),
  KEY `idx_status` (`status`),
  KEY `idx_created` (`created_at`),
  CONSTRAINT `demo_requests_ibfk_1` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `demo_requests`
--

LOCK TABLES `demo_requests` WRITE;
/*!40000 ALTER TABLE `demo_requests` DISABLE KEYS */;
INSERT INTO `demo_requests` VALUES (1,'Tutu Kumar','hi@manager.com','6001122334','North Lakhimpur','0-500','classpulse','kjhhjh','contacted','Okay',NULL,'2025-12-22 10:53:11','2025-12-22 12:00:17');
/*!40000 ALTER TABLE `demo_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_campaigns`
--

DROP TABLE IF EXISTS `email_campaigns`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_campaigns` (
  `id` int NOT NULL AUTO_INCREMENT,
  `template_id` int DEFAULT NULL,
  `recipient_email` varchar(255) NOT NULL,
  `recipient_name` varchar(100) DEFAULT NULL,
  `institution_name` varchar(255) DEFAULT NULL,
  `subject` varchar(255) NOT NULL,
  `status` enum('sent','failed','pending') DEFAULT 'pending',
  `sent_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `template_id` (`template_id`),
  CONSTRAINT `email_campaigns_ibfk_1` FOREIGN KEY (`template_id`) REFERENCES `email_templates` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_campaigns`
--

LOCK TABLES `email_campaigns` WRITE;
/*!40000 ALTER TABLE `email_campaigns` DISABLE KEYS */;
INSERT INTO `email_campaigns` VALUES (1,1,'tutuk168@gmail.com','Dr. Biman Chetia','North Lakhimpur College','Invitation to Explore ClassPulse - Digital Attendance Management Solution','sent','2025-12-31 04:54:57','2025-12-31 10:24:57'),(2,1,'tutuk168@gmail.com','Dr. Biman Chetia','North Lakhimpur College','Invitation to Explore ClassPulse - Digital Attendance Management Solution','failed',NULL,'2025-12-31 10:34:15'),(3,1,'tutuk168@gmail.com','Dr. Biman Chetia','North Lakhimpur College','Invitation to Explore ClassPulse - Digital Attendance Management Solution','sent','2025-12-31 05:07:39','2025-12-31 10:37:39'),(4,1,'tutuk168@gmail.com','Dr. Biman Chetia','North Lakhimpur College','Invitation to Explore ClassPulse - Digital Attendance Management Solution','sent','2025-12-31 05:09:27','2025-12-31 10:39:27'),(5,1,'tutuk168@gmail.com','Dr. Biman Chetia','North Lakhimpur College','Invitation to Explore ClassPulse - Digital Attendance Management Solution','sent','2025-12-31 05:44:02','2025-12-31 11:14:02'),(6,1,'tutuk168@gmail.com','Dr. Biman Chetia','North Lakhimpur College','Invitation to Explore ClassPulse - Digital Attendance Management Solution','sent','2025-12-31 05:45:23','2025-12-31 11:15:23'),(7,1,'tutuk168@gmail.com','Dr. Biman Chetia','North Lakhimpur College','Invitation to Explore ClassPulse - Digital Attendance Management Solution','sent','2025-12-31 08:16:07','2025-12-31 13:46:07');
/*!40000 ALTER TABLE `email_campaigns` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `email_templates`
--

DROP TABLE IF EXISTS `email_templates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `email_templates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `subject` varchar(255) NOT NULL,
  `html_content` text NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `email_templates`
--

LOCK TABLES `email_templates` WRITE;
/*!40000 ALTER TABLE `email_templates` DISABLE KEYS */;
INSERT INTO `email_templates` VALUES (1,'ClassPulse Introduction','Invitation to Explore ClassPulse - Digital Attendance Management Solution','<!DOCTYPE html>\n<html>\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n    <style>\n        body { margin: 0; padding: 0; font-family: Georgia, \'Times New Roman\', serif; background: #f5f5f5; }\n        .wrapper { max-width: 680px; margin: 0 auto; background: #ffffff; }\n        .header { background: #1e3a5f; padding: 40px; text-align: center; border-bottom: 4px solid #c9a227; }\n        .header-icon { width: 90px; height: 90px; background: #ffffff; border-radius: 50%; margin: 0 auto 20px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.15); }\n        .header-icon img { width: 100%; height: 100%; object-fit: cover; display: block; }\n        .header h1 { color: #ffffff; font-size: 28px; margin: 0 0 8px 0; font-weight: 600; letter-spacing: 1px; }\n        .header p { color: #c9a227; font-size: 14px; margin: 0; letter-spacing: 2px; text-transform: uppercase; }\n        .content { padding: 50px 45px; color: #333333; }\n        .date { color: #666666; font-size: 13px; margin-bottom: 30px; }\n        .greeting { font-size: 16px; color: #1e3a5f; margin-bottom: 25px; font-weight: 600; }\n        .body-text { font-size: 15px; line-height: 1.9; color: #444444; margin-bottom: 20px; text-align: justify; }\n        .section-title { font-size: 18px; color: #1e3a5f; margin: 35px 0 20px 0; font-weight: 600; border-bottom: 2px solid #c9a227; padding-bottom: 10px; }\n        .feature-list { margin: 25px 0; padding: 0; }\n        .feature-list li { font-size: 14px; line-height: 1.8; color: #444444; margin-bottom: 12px; padding-left: 25px; position: relative; list-style: none; }\n        .feature-list li:before { content: \"\"; position: absolute; left: 0; top: 8px; width: 8px; height: 8px; background: #c9a227; border-radius: 50%; }\n        .highlight-box { background: #f8f9fa; border-left: 4px solid #1e3a5f; padding: 25px 30px; margin: 30px 0; }\n        .highlight-box p { margin: 0; font-size: 14px; line-height: 1.8; color: #555555; font-style: italic; }\n        .stats-section { background: #1e3a5f; padding: 30px 40px; margin: 35px 0; }\n        .stats-grid { display: table; width: 100%; }\n        .stat-item { display: table-cell; text-align: center; width: 25%; padding: 10px; }\n        .stat-value { color: #c9a227; font-size: 24px; font-weight: 700; display: block; font-family: Arial, sans-serif; }\n        .stat-label { color: #ffffff; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin-top: 5px; display: block; }\n        .cta-section { text-align: center; padding: 40px 30px; background: #fafafa; border-top: 1px solid #eeeeee; border-bottom: 1px solid #eeeeee; }\n        .cta-section p { font-size: 15px; color: #555555; margin: 0 0 25px 0; }\n        .cta-button { display: inline-block; background: #1e3a5f; color: #ffffff; padding: 15px 45px; text-decoration: none; font-size: 14px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; border: 2px solid #1e3a5f; transition: all 0.3s; }\n        .cta-button:hover { background: transparent; color: #1e3a5f; }\n        .closing { margin-top: 35px; font-size: 15px; line-height: 1.8; color: #444444; }\n        .signature { margin-top: 30px; padding-top: 25px; border-top: 1px solid #eeeeee; }\n        .signature p { margin: 0; font-size: 14px; color: #333333; line-height: 1.6; }\n        .signature .name { font-weight: 600; color: #1e3a5f; }\n        .footer { background: #1e3a5f; padding: 35px 40px; text-align: center; }\n        .footer-links { margin-bottom: 20px; }\n        .footer-links a { color: #c9a227; text-decoration: none; margin: 0 15px; font-size: 13px; }\n        .footer-contact { color: #ffffff; font-size: 13px; margin-bottom: 15px; }\n        .footer-contact a { color: #c9a227; text-decoration: none; }\n        .copyright { color: #8899aa; font-size: 11px; margin-top: 20px; }\n        @media only screen and (max-width: 600px) {\n            .content { padding: 35px 25px; }\n            .stats-grid { display: block; }\n            .stat-item { display: block; width: 100%; padding: 15px 0; border-bottom: 1px solid rgba(255,255,255,0.1); }\n            .stat-item:last-child { border-bottom: none; }\n        }\n    </style>\n</head>\n<body>\n    <div class=\"wrapper\">\n        <div class=\"header\">\n            <div class=\"header-icon\">\n                <img src=\"https://classpulse.co.in/applogo.jpeg\" alt=\"ClassPulse\">\n            </div>\n            <h1>ClassPulse</h1>\n            <p>Academic Management Solutions</p>\n        </div>\n        \n        <div class=\"content\">\n            <p class=\"greeting\">Dear {{RECIPIENT_NAME}},</p>\n            \n            <p class=\"body-text\">\n                I hope this correspondence finds you in good health and high spirits. I am writing to introduce you to ClassPulse, a comprehensive digital attendance management platform designed exclusively for educational institutions.\n            </p>\n            \n            <p class=\"body-text\">\n                At {{INSTITUTION_NAME}}, we understand that managing attendance records, processing leave applications, and generating academic reports can be time-consuming and resource-intensive. ClassPulse has been developed to address these challenges through a streamlined, paperless solution.\n            </p>\n            \n            <div class=\"highlight-box\">\n                <p>\n                    \"ClassPulse has transformed how we manage attendance at our institution. What used to take hours now takes minutes, and our faculty can focus more on teaching rather than administrative tasks.\"\n                </p>\n            </div>\n            \n            <h3 class=\"section-title\">Key Capabilities</h3>\n            \n            <ul class=\"feature-list\">\n                <li><strong>Rapid Attendance Recording</strong> - Complete class attendance in under two minutes with integrated photo verification</li>\n                <li><strong>Digital Leave Management</strong> - Paperless application processing with document attachment and multi-level approval workflows</li>\n                <li><strong>Comprehensive Reporting</strong> - Generate detailed attendance reports in PDF and Excel formats instantly</li>\n                <li><strong>Real-time Notifications</strong> - Automated alerts for attendance thresholds, leave status updates, and institutional announcements</li>\n                <li><strong>Location Verification</strong> - Optional geofencing to ensure attendance authenticity</li>\n                <li><strong>Role-based Access</strong> - Dedicated interfaces for administrators, faculty, and students</li>\n            </ul>\n            \n            <div class=\"stats-section\">\n                <div class=\"stats-grid\">\n                    <div class=\"stat-item\">\n                        <span class=\"stat-value\">2 min</span>\n                        <span class=\"stat-label\">Attendance Time</span>\n                    </div>\n                    <div class=\"stat-item\">\n                        <span class=\"stat-value\">80%</span>\n                        <span class=\"stat-label\">Reduced Admin Work</span>\n                    </div>\n                    <div class=\"stat-item\">\n                        <span class=\"stat-value\">100%</span>\n                        <span class=\"stat-label\">Paperless Process</span>\n                    </div>\n                    <div class=\"stat-item\">\n                        <span class=\"stat-value\">24/7</span>\n                        <span class=\"stat-label\">System Access</span>\n                    </div>\n                </div>\n            </div>\n            \n            <p class=\"body-text\">\n                We offer a complimentary 30-day trial period, allowing your institution to experience the full capabilities of ClassPulse without any financial commitment. Our team will provide complete onboarding support, including data migration assistance and staff training.\n            </p>\n            \n            <p class=\"closing\">\n                I would welcome the opportunity to schedule a brief demonstration at your convenience to discuss how ClassPulse can benefit {{INSTITUTION_NAME}}. Please do not hesitate to reach out should you have any questions or require additional information.\n            </p>\n            \n            <div class=\"signature\">\n                <p>With warm regards,</p>\n                <p class=\"name\">The ClassPulse Team</p>\n                <p>ClassPulse - Academic Management Solutions</p>\n                <p>Email: support@classpulse.co.in</p>\n            </div>\n        </div>\n        \n        <div class=\"cta-section\">\n            <p>Ready to modernize your institution\'s attendance management?</p>\n            <a href=\"https://classpulse.co.in/#demo\" class=\"cta-button\">Schedule a Demonstration</a>\n        </div>\n        \n        <div class=\"footer\">\n            <div class=\"footer-links\">\n                <a href=\"https://classpulse.co.in\">Website</a>\n                <a href=\"https://classpulse.co.in/product-classpulse.html\">Product Details</a>\n                <a href=\"https://classpulse.co.in/#pricing\">Pricing</a>\n                <a href=\"https://classpulse.co.in/#contact\">Contact Us</a>\n            </div>\n            <div class=\"footer-contact\">\n                For inquiries: <a href=\"mailto:support@classpulse.co.in\">support@classpulse.co.in</a>\n            </div>\n            <p class=\"copyright\">\n                &copy; 2025 ClassPulse. All rights reserved.<br>\n                This email was sent to introduce our services to educational institutions.\n            </p>\n        </div>\n    </div>\n</body>\n</html>','Formal introduction template for educational institutions',1,'2025-12-31 10:24:09','2025-12-31 10:24:09'),(2,'Follow-up Template','Follow-up: ClassPulse Demonstration Request for {{INSTITUTION_NAME}}','<!DOCTYPE html>\n<html>\n<head>\n    <meta charset=\"UTF-8\">\n    <style>\n        body { margin: 0; padding: 0; font-family: Georgia, \'Times New Roman\', serif; background: #f5f5f5; }\n        .wrapper { max-width: 650px; margin: 0 auto; background: #ffffff; }\n        .header { background: #1e3a5f; padding: 35px; text-align: center; border-bottom: 3px solid #c9a227; }\n        .header h1 { color: #ffffff; font-size: 24px; margin: 0; font-weight: 600; letter-spacing: 1px; }\n        .content { padding: 45px 40px; color: #333333; }\n        .greeting { font-size: 16px; color: #1e3a5f; margin-bottom: 25px; }\n        .body-text { font-size: 15px; line-height: 1.9; color: #444444; margin-bottom: 20px; text-align: justify; }\n        .cta-box { background: #f8f9fa; border: 1px solid #e5e7eb; padding: 30px; text-align: center; margin: 30px 0; }\n        .cta-box p { margin: 0 0 20px 0; font-size: 15px; color: #555555; }\n        .cta-button { display: inline-block; background: #1e3a5f; color: #ffffff; padding: 14px 40px; text-decoration: none; font-size: 13px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; }\n        .signature { margin-top: 35px; padding-top: 25px; border-top: 1px solid #eeeeee; }\n        .signature p { margin: 0; font-size: 14px; color: #333333; line-height: 1.6; }\n        .signature .name { font-weight: 600; color: #1e3a5f; }\n        .footer { background: #1e3a5f; padding: 25px; text-align: center; color: #8899aa; font-size: 12px; }\n        .footer a { color: #c9a227; text-decoration: none; }\n    </style>\n</head>\n<body>\n    <div class=\"wrapper\">\n        <div class=\"header\">\n            <h1>ClassPulse</h1>\n        </div>\n        <div class=\"content\">\n            <p class=\"greeting\">Dear {{RECIPIENT_NAME}},</p>\n            \n            <p class=\"body-text\">\n                I hope this message finds you well. I am writing to follow up on my previous correspondence regarding ClassPulse, our digital attendance management solution for educational institutions.\n            </p>\n            \n            <p class=\"body-text\">\n                I understand that administrative decisions require careful consideration, and I wanted to reiterate our commitment to supporting {{INSTITUTION_NAME}} in modernizing its attendance management processes.\n            </p>\n            \n            <p class=\"body-text\">\n                Should you have any questions or concerns that I can address, I would be pleased to arrange a brief call at your earliest convenience. Alternatively, I can provide additional documentation or references from institutions currently utilizing our platform.\n            </p>\n            \n            <div class=\"cta-box\">\n                <p>I remain at your disposal for any further information you may require.</p>\n                <a href=\"https://classpulse.co.in/#demo\" class=\"cta-button\">Request a Callback</a>\n            </div>\n            \n            <p class=\"body-text\">\n                Thank you for your time and consideration. I look forward to the possibility of working together.\n            </p>\n            \n            <div class=\"signature\">\n                <p>With kind regards,</p>\n                <p class=\"name\">The ClassPulse Team</p>\n                <p>support@classpulse.co.in</p>\n            </div>\n        </div>\n        <div class=\"footer\">\n            &copy; 2025 ClassPulse | <a href=\"https://classpulse.co.in\">classpulse.co.in</a>\n        </div>\n    </div>\n</body>\n</html>','Professional follow-up template for pending inquiries',0,'2025-12-31 10:24:09','2025-12-31 10:24:09'),(3,'Special Offer Template','Exclusive Partnership Opportunity for {{INSTITUTION_NAME}}','<!DOCTYPE html>\n<html>\n<head>\n    <meta charset=\"UTF-8\">\n    <style>\n        body { margin: 0; padding: 0; font-family: Georgia, \'Times New Roman\', serif; background: #f5f5f5; }\n        .wrapper { max-width: 650px; margin: 0 auto; background: #ffffff; }\n        .header { background: linear-gradient(135deg, #1e3a5f 0%, #2d4a6f 100%); padding: 40px; text-align: center; border-bottom: 4px solid #c9a227; }\n        .header h1 { color: #ffffff; font-size: 26px; margin: 0 0 10px 0; font-weight: 600; }\n        .header .offer-badge { display: inline-block; background: #c9a227; color: #1e3a5f; padding: 8px 25px; font-size: 14px; font-weight: 700; letter-spacing: 1px; margin-top: 15px; }\n        .content { padding: 45px 40px; color: #333333; }\n        .greeting { font-size: 16px; color: #1e3a5f; margin-bottom: 25px; }\n        .body-text { font-size: 15px; line-height: 1.9; color: #444444; margin-bottom: 20px; text-align: justify; }\n        .offer-box { background: #fdfbf7; border: 2px solid #c9a227; padding: 35px; text-align: center; margin: 35px 0; }\n        .offer-box h3 { color: #1e3a5f; font-size: 20px; margin: 0 0 15px 0; }\n        .offer-box .discount { font-size: 42px; font-weight: 700; color: #c9a227; font-family: Arial, sans-serif; }\n        .offer-box p { color: #666666; font-size: 14px; margin: 15px 0 0 0; }\n        .offer-code { background: #1e3a5f; color: #c9a227; padding: 12px 30px; display: inline-block; font-size: 18px; font-weight: 700; letter-spacing: 3px; margin: 20px 0; font-family: \'Courier New\', monospace; }\n        .terms { font-size: 13px; color: #888888; font-style: italic; }\n        .cta-button { display: inline-block; background: #1e3a5f; color: #ffffff; padding: 15px 45px; text-decoration: none; font-size: 13px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; margin-top: 25px; }\n        .signature { margin-top: 35px; padding-top: 25px; border-top: 1px solid #eeeeee; }\n        .signature p { margin: 0; font-size: 14px; color: #333333; line-height: 1.6; }\n        .signature .name { font-weight: 600; color: #1e3a5f; }\n        .footer { background: #1e3a5f; padding: 25px; text-align: center; color: #8899aa; font-size: 12px; }\n        .footer a { color: #c9a227; text-decoration: none; }\n    </style>\n</head>\n<body>\n    <div class=\"wrapper\">\n        <div class=\"header\">\n            <h1>ClassPulse</h1>\n            <span class=\"offer-badge\">EXCLUSIVE OFFER</span>\n        </div>\n        <div class=\"content\">\n            <p class=\"greeting\">Dear {{RECIPIENT_NAME}},</p>\n            \n            <p class=\"body-text\">\n                I am pleased to extend an exclusive partnership opportunity to {{INSTITUTION_NAME}}. As part of our initiative to support educational institutions in their digital transformation journey, we are offering a special discount on our ClassPulse platform.\n            </p>\n            \n            <div class=\"offer-box\">\n                <h3>Limited Time Partnership Discount</h3>\n                <div class=\"discount\">20% OFF</div>\n                <p>On your first year subscription</p>\n                <div class=\"offer-code\">CAMPUS20</div>\n                <p class=\"terms\">Please quote this code when registering</p>\n            </div>\n            \n            <p class=\"body-text\">\n                This offer includes full access to all ClassPulse features, dedicated onboarding support, staff training sessions, and priority technical assistance throughout your subscription period.\n            </p>\n            \n            <p class=\"body-text\">\n                Please note that this offer is valid for a limited period. I would be happy to discuss the details further and answer any questions you may have.\n            </p>\n            \n            <p style=\"text-align: center;\">\n                <a href=\"https://classpulse.co.in/#demo\" class=\"cta-button\">Claim This Offer</a>\n            </p>\n            \n            <div class=\"signature\">\n                <p>With warm regards,</p>\n                <p class=\"name\">The ClassPulse Team</p>\n                <p>support@classpulse.co.in</p>\n            </div>\n        </div>\n        <div class=\"footer\">\n            &copy; 2025 ClassPulse | <a href=\"https://classpulse.co.in\">classpulse.co.in</a>\n        </div>\n    </div>\n</body>\n</html>','Formal special offer template for partnership opportunities',0,'2025-12-31 10:24:09','2025-12-31 10:24:09');
/*!40000 ALTER TABLE `email_templates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `newsletter_subscribers`
--

DROP TABLE IF EXISTS `newsletter_subscribers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `newsletter_subscribers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `subscribed_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `unsubscribed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_email` (`email`),
  KEY `idx_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `newsletter_subscribers`
--

LOCK TABLES `newsletter_subscribers` WRITE;
/*!40000 ALTER TABLE `newsletter_subscribers` DISABLE KEYS */;
/*!40000 ALTER TABLE `newsletter_subscribers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_resets`
--

DROP TABLE IF EXISTS `password_resets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_resets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used` tinyint(1) DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_token` (`token`),
  KEY `idx_expires` (`expires_at`),
  CONSTRAINT `password_resets_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_resets`
--

LOCK TABLES `password_resets` WRITE;
/*!40000 ALTER TABLE `password_resets` DISABLE KEYS */;
INSERT INTO `password_resets` VALUES (3,1,'bbc9ee4652d8c5bb9a868a6c6d8dee5bb965c5b7c147bfba20953dac5dfac73b','2025-12-23 07:18:19',0,'2025-12-23 11:48:19');
/*!40000 ALTER TABLE `password_resets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `tagline` varchar(500) DEFAULT NULL,
  `description` text,
  `icon` varchar(100) DEFAULT 'fas fa-box',
  `image_path` varchar(500) DEFAULT NULL,
  `features` text,
  `is_featured` tinyint(1) DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `display_order` int DEFAULT '0',
  `page_file` varchar(255) DEFAULT NULL,
  `manual_url` varchar(500) DEFAULT NULL,
  `demo_url` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'ClassPulse','classpulse','Smart Academic Management Platform','An all-in-one solution for attendance tracking, leave management, syllabus planning, real-time notifications, and academic analytics. Empowering institutions with seamless communication between teachers, students, and administrators.','fas fa-graduation-cap',NULL,'[\"2-Minute Attendance Marking\", \"Digital Leave Management\", \"Syllabus & Progress Tracking\", \"Real-time Push Notifications\", \"Analytics & Reports\", \"Bulk Import/Export\", \"Student Promotion System\", \"Multi-Language Support\"]',1,0,1,'product-classpulse.html','manual.html',NULL,'2025-12-31 06:07:51','2025-12-31 14:34:53');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `screenshots`
--

DROP TABLE IF EXISTS `screenshots`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `screenshots` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int DEFAULT NULL,
  `user_role` enum('super_admin','department_admin','teacher','student') NOT NULL,
  `title` varchar(150) NOT NULL,
  `description` text,
  `image_path` varchar(500) NOT NULL,
  `thumbnail_path` varchar(500) DEFAULT NULL,
  `display_order` int DEFAULT '0',
  `is_active` tinyint(1) DEFAULT '1',
  `uploaded_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_unique_screenshot` (`user_role`,`title`,`image_path`),
  KEY `uploaded_by` (`uploaded_by`),
  KEY `idx_role` (`user_role`),
  KEY `idx_order` (`display_order`),
  KEY `idx_active` (`is_active`),
  KEY `product_id` (`product_id`),
  CONSTRAINT `screenshots_ibfk_1` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  CONSTRAINT `screenshots_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL,
  CONSTRAINT `screenshots_ibfk_3` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=64 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `screenshots`
--

LOCK TABLES `screenshots` WRITE;
/*!40000 ALTER TABLE `screenshots` DISABLE KEYS */;
INSERT INTO `screenshots` VALUES (1,1,'super_admin','Dashboard Overview','Complete institutional overview with real-time statistics and analytics','uploads/screenshots/super_admin-1767168983-6954dbd735976.png',NULL,1,1,NULL,'2025-12-22 09:35:33','2025-12-31 13:46:23'),(2,1,'super_admin','Department Management','Create and manage departments with assigned admins','uploads/screenshots/super_admin-1767168999-6954dbe73b64e.png',NULL,2,1,NULL,'2025-12-22 09:35:33','2025-12-31 13:46:39'),(3,1,'super_admin','Students Management','Manage all Students from different departments','uploads/screenshots/super_admin-1767169027-6954dc03740ff.png',NULL,4,1,NULL,'2025-12-22 09:35:33','2025-12-31 13:47:07'),(4,1,'super_admin','Reports & Analytics','Institution-wide attendance reports and trend analysis','uploads/screenshots/super_admin-1767169041-6954dc11c84ac.png',NULL,5,1,NULL,'2025-12-22 09:35:33','2025-12-31 13:47:21'),(5,1,'department_admin','Department Dashboard','Department-specific metrics and quick actions','uploads/screenshots/department_admin-1767163932-6954c81cac284.png',NULL,1,1,NULL,'2025-12-22 09:35:33','2025-12-31 12:22:12'),(9,1,'teacher','Teacher Dashboard','Teacher Dashboard','uploads/screenshots/teacher-1767165556-6954ce74c9d07.jpeg',NULL,1,1,NULL,'2025-12-22 09:35:33','2025-12-31 12:49:16'),(10,1,'teacher','Session Management','Create and manage attendance sessions','uploads/screenshots/teacher-1767165924-6954cfe4d4233.jpeg',NULL,2,1,NULL,'2025-12-22 09:35:33','2025-12-31 12:55:24'),(11,1,'teacher','Leave Requests','Review and approve student leave applications','uploads/screenshots/teacher-1766563314-694b9df292380.png',NULL,3,1,NULL,'2025-12-22 09:35:33','2025-12-31 11:47:24'),(12,1,'teacher','Class Notifications','Send notifications about class cancellation or postponement','uploads/screenshots/teacher-1767165904-6954cfd0d575f.jpeg',NULL,4,1,NULL,'2025-12-22 09:35:33','2025-12-31 12:55:04'),(13,1,'student','Dashboard','View overall and subject-wise attendance percentage','uploads/screenshots/student-1767167369-6954d58916a67.jpeg',NULL,1,1,NULL,'2025-12-22 09:35:33','2025-12-31 13:19:29'),(14,1,'student','Leave Application','Apply for leave online with document attachment','uploads/screenshots/student-1767167386-6954d59a4e2ed.jpeg',NULL,2,1,NULL,'2025-12-22 09:35:33','2025-12-31 13:19:46'),(15,1,'student','Subject & Syllabus','Access enrolled subjects and download syllabus','uploads/screenshots/student-1767167429-6954d5c5b41fe.jpeg',NULL,3,1,NULL,'2025-12-22 09:35:33','2025-12-31 13:20:29'),(16,1,'student','Notifications','Receive alerts for low attendance and class updates','uploads/screenshots/student-1767167447-6954d5d79dd5b.jpeg',NULL,4,1,NULL,'2025-12-22 09:35:33','2025-12-31 13:20:47'),(33,1,'super_admin','Teachers Management','Manage all Teachers from Different departments','uploads/screenshots/super_admin-1767169014-6954dbf6dd88d.png',NULL,3,1,1,'2025-12-22 10:33:16','2025-12-31 13:46:54'),(34,1,'super_admin','Attendance Report Preview','Preview Attendance Report','uploads/screenshots/super_admin-1766379973-6948d1c500506.png',NULL,6,1,1,'2025-12-22 10:36:13','2025-12-31 11:47:24'),(36,1,'department_admin','Manage Subjects','','uploads/screenshots/department_admin-1767163978-6954c84ae1708.png',NULL,2,1,1,'2025-12-24 13:38:31','2025-12-31 12:22:58'),(37,1,'department_admin','Manage Students','','uploads/screenshots/department_admin-1767164000-6954c8605108d.png',NULL,3,1,1,'2025-12-24 13:39:02','2025-12-31 12:23:20'),(38,1,'department_admin','Manage Teachers','','uploads/screenshots/department_admin-1767164029-6954c87d576f5.png',NULL,4,1,1,'2025-12-24 13:40:00','2025-12-31 12:23:49'),(39,NULL,'department_admin','Assign Subject Teacher','','uploads/screenshots/department_admin-1767164067-6954c8a3a1db4.png',NULL,5,1,1,'2025-12-31 12:24:27','2025-12-31 12:24:27'),(40,NULL,'department_admin','Attendance Reports','','uploads/screenshots/department_admin-1767164096-6954c8c06e2b1.png',NULL,6,1,1,'2025-12-31 12:24:56','2025-12-31 12:24:56'),(41,NULL,'department_admin','Course Management','','uploads/screenshots/department_admin-1767164125-6954c8dd1edc8.png',NULL,7,1,1,'2025-12-31 12:25:25','2025-12-31 12:25:25'),(42,NULL,'department_admin','My Profile','','uploads/screenshots/department_admin-1767164162-6954c902e345c.png',NULL,8,1,1,'2025-12-31 12:26:02','2025-12-31 12:26:16'),(43,NULL,'department_admin','Submit Feedback','','uploads/screenshots/department_admin-1767164210-6954c932bb695.png',NULL,9,1,1,'2025-12-31 12:26:50','2025-12-31 12:27:06'),(44,NULL,'department_admin','Messaging & Notifications','','uploads/screenshots/department_admin-1767164264-6954c9687611c.png',NULL,10,1,1,'2025-12-31 12:27:44','2025-12-31 12:27:44'),(45,NULL,'department_admin','Settings & Imports','','uploads/screenshots/department_admin-1767164293-6954c98577686.png',NULL,11,1,1,'2025-12-31 12:28:13','2025-12-31 12:28:13'),(46,NULL,'teacher','Quick Attendance','Mark Attendance instantly','uploads/screenshots/teacher-1767165814-6954cf76609c2.jpeg',NULL,5,1,1,'2025-12-31 12:50:41','2025-12-31 12:53:34'),(47,NULL,'teacher','Session Details','','uploads/screenshots/teacher-1767165949-6954cffd3a9f9.jpeg',NULL,6,1,1,'2025-12-31 12:55:49','2025-12-31 12:55:49'),(48,NULL,'teacher','Manage Syllabus','','uploads/screenshots/teacher-1767165978-6954d01a44526.jpeg',NULL,7,1,1,'2025-12-31 12:56:18','2025-12-31 12:56:18'),(49,NULL,'teacher','Feedback Management','','uploads/screenshots/teacher-1767166007-6954d0372785c.jpeg',NULL,8,1,1,'2025-12-31 12:56:47','2025-12-31 12:56:47'),(50,NULL,'teacher','Settings','','uploads/screenshots/teacher-1767166033-6954d0514db84.jpeg',NULL,9,1,1,'2025-12-31 12:57:13','2025-12-31 12:57:13'),(51,NULL,'teacher','My Students','','uploads/screenshots/teacher-1767166056-6954d068bf163.jpeg',NULL,10,1,1,'2025-12-31 12:57:36','2025-12-31 12:57:36'),(52,NULL,'teacher','Apply Feedback','','uploads/screenshots/teacher-1767166339-6954d183bdfc0.jpeg',NULL,11,1,1,'2025-12-31 13:02:19','2025-12-31 13:02:19'),(53,NULL,'teacher','Notification Setting','','uploads/screenshots/teacher-1767166448-6954d1f0d0cc4.jpeg',NULL,12,1,1,'2025-12-31 13:04:08','2025-12-31 13:04:08'),(54,NULL,'student','Realtime Notification Alert','','uploads/screenshots/student-1767167496-6954d6084812d.jpeg',NULL,5,1,1,'2025-12-31 13:21:36','2025-12-31 13:21:36'),(55,NULL,'student','Low Attendance Alert','','uploads/screenshots/student-1767167558-6954d64631798.jpeg',NULL,6,1,1,'2025-12-31 13:22:38','2025-12-31 13:23:00'),(56,NULL,'student','Overall Subject Wise Attendance','','uploads/screenshots/student-1767167661-6954d6ad18aae.jpeg',NULL,7,1,1,'2025-12-31 13:24:21','2025-12-31 13:24:21'),(57,NULL,'student','Subject Specific Attendance','','uploads/screenshots/student-1767167715-6954d6e3a8be9.jpeg',NULL,8,1,1,'2025-12-31 13:25:15','2025-12-31 13:25:30'),(58,NULL,'student','Navigation Drawer','','uploads/screenshots/student-1767167792-6954d7307ab9c.jpeg',NULL,9,1,1,'2025-12-31 13:26:32','2025-12-31 13:26:32'),(59,NULL,'student','Feedback Management','','uploads/screenshots/student-1767167876-6954d78439262.jpeg',NULL,10,1,1,'2025-12-31 13:27:56','2025-12-31 13:27:56'),(60,NULL,'super_admin','Geofencing','Location based attendance marking, it will verify the location of the teachers while marking attendance, prevent unauthorized marking.','uploads/screenshots/super_admin-1767169209-6954dcb9f1b3c.png',NULL,7,1,1,'2025-12-31 13:48:38','2025-12-31 13:50:09'),(61,NULL,'super_admin','Subscription and Billing Plan Management','Manage your subscription and billing.','uploads/screenshots/super_admin-1767169283-6954dd0300dc7.png',NULL,8,1,1,'2025-12-31 13:51:23','2025-12-31 13:51:23'),(62,NULL,'super_admin','Courses Management','Manage all you courses of entire institute','uploads/screenshots/super_admin-1767169349-6954dd457872c.png',NULL,9,1,1,'2025-12-31 13:52:29','2025-12-31 13:52:29'),(63,NULL,'super_admin','Publish Notices','Sends Reatime notices to entire institute teacher, students in just single click','uploads/screenshots/super_admin-1767169486-6954ddce6516c.png',NULL,10,1,1,'2025-12-31 13:54:46','2025-12-31 13:54:46');
/*!40000 ALTER TABLE `screenshots` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `site_settings`
--

DROP TABLE IF EXISTS `site_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `site_settings` (
  `id` int NOT NULL,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text,
  `setting_type` enum('text','number','boolean','json','image') DEFAULT 'text',
  `description` varchar(255) DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `site_settings`
--

LOCK TABLES `site_settings` WRITE;
/*!40000 ALTER TABLE `site_settings` DISABLE KEYS */;
INSERT INTO `site_settings` VALUES (1,'site_name','ClassPulse','text','Website name',1,'2025-12-31 20:02:21'),(2,'site_tagline','Smart Academic Management System','text','Website tagline',1,'2025-12-31 20:02:21'),(3,'site_email','support@classpulse.co.in','text','Primary contact email',1,'2025-12-23 13:08:09'),(4,'support_email','support@classpulse.co.in','text','Support email',1,'2025-12-23 13:08:09'),(5,'site_phone','+91 9706290998','text','Primary contact phone',1,'2025-12-23 13:08:09'),(6,'site_address','India','text','Business address',1,'2025-12-31 20:02:21'),(7,'maintenance_mode','false','boolean','Enable maintenance mode',NULL,'2025-12-22 09:35:33'),(8,'allow_demo_requests','true','boolean','Allow demo request submissions',NULL,'2025-12-22 09:35:33'),(9,'max_login_attempts','5','number','Max failed login attempts before lockout',1,'2025-12-22 10:21:15'),(10,'lockout_duration','30','number','Account lockout duration in minutes',1,'2025-12-22 10:21:15'),(11,'session_lifetime','120','number','Session lifetime in minutes',1,'2025-12-22 10:21:15'),(12,'google_analytics_id','','text','Google Analytics tracking ID',1,'2025-12-22 10:21:15'),(13,'facebook_pixel_id','','text','Facebook Pixel ID',1,'2025-12-22 10:21:15'),(15,'address_holding','Pathali Pahar, Lakhimpur, Assam - 784163','text','Holding/Building number',1,'2025-12-31 20:02:21'),(16,'smtp_host','smtp.gmail.com','text','SMTP server hostname',1,'2025-12-31 16:43:39'),(17,'smtp_port','587','number','SMTP server port (465 for SSL, 587 for TLS)',1,'2025-12-31 16:43:39'),(18,'smtp_user','classpulse85@gmail.com','text','SMTP username/email',1,'2025-12-31 16:43:39'),(19,'smtp_pass','eoarvbaypcueeeba','text','SMTP password',1,'2025-12-31 16:43:39'),(20,'smtp_from','classpulse85@gmail.com','text','From email address',1,'2025-12-31 16:43:39'),(21,'smtp_from_name','ClassPulse','text','From name for emails',1,'2025-12-31 16:43:39'),(22,'smtp_encryption','tls','text','Encryption type: ssl or tls',1,'2025-12-31 16:43:39');
/*!40000 ALTER TABLE `site_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_sessions`
--

DROP TABLE IF EXISTS `user_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_sessions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `session_token` varchar(255) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text,
  `expires_at` datetime NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `session_token` (`session_token`),
  KEY `idx_token` (`session_token`),
  KEY `idx_user` (`user_id`),
  KEY `idx_expires` (`expires_at`),
  CONSTRAINT `user_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_sessions`
--

LOCK TABLES `user_sessions` WRITE;
/*!40000 ALTER TABLE `user_sessions` DISABLE KEYS */;
INSERT INTO `user_sessions` VALUES (69,1,'5b7294e9c836744df56e36665e557dbcdca2bc8c91efda7ae799b0adb0af2a69','127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0','2025-12-31 15:45:45','2025-12-31 19:15:45');
/*!40000 ALTER TABLE `user_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(100) DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `role` enum('super_admin','admin','editor') DEFAULT 'editor',
  `is_active` tinyint(1) DEFAULT '1',
  `email_verified` tinyint(1) DEFAULT '0',
  `email_verified_at` datetime DEFAULT NULL,
  `last_login` datetime DEFAULT NULL,
  `login_attempts` int DEFAULT '0',
  `locked_until` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_email` (`email`),
  KEY `idx_username` (`username`),
  KEY `idx_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','tutuk168@gmail.com','$2y$10$UWCLkRBDlmVpC/phN5xzh./zF/.Vbv7/2FufF9fGXj2BnC4teHf96','Administrator',NULL,'super_admin',1,1,NULL,'2025-12-31 19:15:45',0,NULL,'2025-12-22 09:35:33','2025-12-31 19:15:45');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-12-31 20:14:33
