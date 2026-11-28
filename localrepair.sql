
/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `localrepair` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;

USE `localrepair`;
DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` varchar(50) NOT NULL,
  `customer_id` varchar(50) DEFAULT NULL,
  `customer_name` varchar(150) DEFAULT NULL,
  `customer_phone` varchar(30) DEFAULT NULL,
  `technician_id` varchar(50) DEFAULT NULL,
  `technician_name` varchar(150) DEFAULT NULL,
  `technician_phone` varchar(30) DEFAULT NULL,
  `service_title` varchar(200) DEFAULT NULL,
  `category` varchar(30) DEFAULT NULL,
  `booking_date` varchar(30) DEFAULT NULL,
  `time_slot` varchar(60) DEFAULT NULL,
  `area` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `estimated_min` int(11) DEFAULT NULL,
  `estimated_max` int(11) DEFAULT NULL,
  `final_amount` int(11) DEFAULT NULL,
  `platform_fee` int(11) DEFAULT NULL,
  `status` varchar(30) DEFAULT NULL,
  `payment_status` varchar(30) DEFAULT NULL,
  `payment_method` varchar(30) DEFAULT NULL,
  `transaction_id` varchar(100) DEFAULT NULL,
  `paid_at` varchar(40) DEFAULT NULL,
  `has_review` tinyint(1) DEFAULT 0,
  `created_at` varchar(40) DEFAULT NULL,
  `data` longtext NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_customer` (`customer_id`),
  KEY `idx_technician` (`technician_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES ('LR-BK-2026-091','user-cust-1','Asif Rahman','01712345678','tech-1','Tariqul Islam','01911223344','AC Master Jet Chemical Wash (2 Units)','ac','2026-03-05','11:00 AM - 1:00 PM','Dhanmondi','Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka',1700,2200,1850,50,'completed','paid_online','bkash','TRX9X2K4891M','2026-03-05 13:10',1,'2026-03-04 15:30','{\"id\":\"LR-BK-2026-091\",\"customerId\":\"user-cust-1\",\"customerName\":\"Asif Rahman\",\"customerPhone\":\"01712345678\",\"technicianId\":\"tech-1\",\"technicianName\":\"Tariqul Islam\",\"technicianPhone\":\"01911223344\",\"technicianAvatar\":\"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80\",\"serviceId\":\"srv-ac-master\",\"serviceTitle\":\"AC Master Jet Chemical Wash (2 Units)\",\"serviceTitleBn\":\"এসি মাস্টার জেট কেমিক্যাল ওয়াশ (২ ইউনিট)\",\"category\":\"ac\",\"date\":\"2026-03-05\",\"timeSlot\":\"11:00 AM - 1:00 PM\",\"area\":\"Dhanmondi\",\"address\":\"Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka\",\"notes\":\"Master bedroom 1.5 ton Gree AC cooling is weak, outdoor fan making high noise.\",\"estimatedMin\":1700,\"estimatedMax\":2200,\"finalAmount\":1850,\"platformFee\":50,\"status\":\"completed\",\"paymentStatus\":\"paid_online\",\"paymentMethod\":\"bkash\",\"transactionId\":\"TRX9X2K4891M\",\"paidAt\":\"2026-03-05 13:10\",\"createdAt\":\"2026-03-04 15:30\",\"hasReview\":true,\"customerReviewed\":true,\"technicianReviewed\":true}',0,'2026-11-23 02:56:04');
INSERT INTO `bookings` VALUES ('LR-BK-2026-104','user-cust-1','Asif Rahman','01712345678','tech-2','Rafiqul Alam','01715566778','Circuit Breaker & DB Box Troubleshooting','electrical','2026-03-12','3:00 PM - 5:00 PM','Dhanmondi','Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka',600,1100,850,50,'technician_en_route','unpaid',NULL,NULL,NULL,0,'2026-03-11 10:15','{\"id\":\"LR-BK-2026-104\",\"customerId\":\"user-cust-1\",\"customerName\":\"Asif Rahman\",\"customerPhone\":\"01712345678\",\"technicianId\":\"tech-2\",\"technicianName\":\"Rafiqul Alam\",\"technicianPhone\":\"01715566778\",\"technicianAvatar\":\"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80\",\"serviceId\":\"srv-elec-db\",\"serviceTitle\":\"Circuit Breaker & DB Box Troubleshooting\",\"serviceTitleBn\":\"সার্কিট ব্রেকার ও ডিস্ট্রিবিউশন বক্স মেরামত\",\"category\":\"electrical\",\"date\":\"2026-03-12\",\"timeSlot\":\"3:00 PM - 5:00 PM\",\"area\":\"Dhanmondi\",\"address\":\"Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka\",\"notes\":\"Main breaker tripped twice during geyser usage. Urgent inspection needed.\",\"estimatedMin\":600,\"estimatedMax\":1100,\"finalAmount\":850,\"platformFee\":50,\"status\":\"technician_en_route\",\"paymentStatus\":\"unpaid\",\"createdAt\":\"2026-03-11 10:15\",\"hasReview\":false,\"customerReviewed\":false,\"technicianReviewed\":false}',1,'2026-11-23 02:56:04');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `job_bids`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_bids` (
  `id` varchar(50) NOT NULL,
  `job_id` varchar(50) NOT NULL,
  `technician_id` varchar(50) DEFAULT NULL,
  `technician_name` varchar(150) DEFAULT NULL,
  `technician_rating` decimal(4,2) DEFAULT NULL,
  `proposed_amount` int(11) DEFAULT NULL,
  `estimated_hours` decimal(5,1) DEFAULT NULL,
  `cover_note` text DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `created_at` varchar(40) DEFAULT NULL,
  `position` int(11) NOT NULL DEFAULT 0,
  `data` longtext NOT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_job` (`job_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `job_bids` WRITE;
/*!40000 ALTER TABLE `job_bids` DISABLE KEYS */;
INSERT INTO `job_bids` VALUES ('bid-1','job-post-101','tech-1','Tariqul Islam',4.90,2800,2.5,'Can bring my high pressure washer and authentic R410A canister today by 2:30 PM. Complete coil flush and manifold digital testing included.','pending','2026-03-12 10:05',0,'{\"id\":\"bid-1\",\"jobId\":\"job-post-101\",\"technicianId\":\"tech-1\",\"technicianName\":\"Tariqul Islam\",\"technicianAvatar\":\"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80\",\"technicianRating\":4.9,\"proposedAmount\":2800,\"estimatedHours\":2.5,\"coverNote\":\"Can bring my high pressure washer and authentic R410A canister today by 2:30 PM. Complete coil flush and manifold digital testing included.\",\"createdAt\":\"2026-03-12 10:05\",\"status\":\"pending\"}','2026-11-23 02:56:04');
INSERT INTO `job_bids` VALUES ('bid-2','job-post-101','tech-3','Sumon Mia',4.70,2600,2.0,'Available right now in Banani nearby. Ready to begin inspection immediately.','pending','2026-03-12 10:20',1,'{\"id\":\"bid-2\",\"jobId\":\"job-post-101\",\"technicianId\":\"tech-3\",\"technicianName\":\"Sumon Mia\",\"technicianAvatar\":\"https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80\",\"technicianRating\":4.7,\"proposedAmount\":2600,\"estimatedHours\":2,\"coverNote\":\"Available right now in Banani nearby. Ready to begin inspection immediately.\",\"createdAt\":\"2026-03-12 10:20\",\"status\":\"pending\"}','2026-11-23 02:56:04');
/*!40000 ALTER TABLE `job_bids` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` varchar(50) NOT NULL,
  `customer_id` varchar(50) DEFAULT NULL,
  `customer_name` varchar(150) DEFAULT NULL,
  `customer_phone` varchar(30) DEFAULT NULL,
  `title` varchar(200) DEFAULT NULL,
  `category` varchar(30) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `area` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `urgency` varchar(20) DEFAULT NULL,
  `budget_min` int(11) DEFAULT NULL,
  `budget_max` int(11) DEFAULT NULL,
  `preferred_date` varchar(30) DEFAULT NULL,
  `preferred_time_slot` varchar(60) DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `assigned_technician_id` varchar(50) DEFAULT NULL,
  `created_at` varchar(40) DEFAULT NULL,
  `data` longtext NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_customer` (`customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
INSERT INTO `jobs` VALUES ('job-post-101','user-cust-2','Nadia Khan (FinTech Hub)','01819876543','Server Room Dual Split AC Chemical Servicing & Gas Top-up','ac','We have 2 units of 2-ton General Inverter split ACs in our server room in Banani Road 11. Temperature is rising and coils need deep chemical jet washing + gas top-up before weekend.','Banani','Road 11, Block D, Level 5, Banani, Dhaka','emergency',2500,3500,'2026-03-12','2:00 PM - 4:00 PM','in_bidding',NULL,'2026-03-12 09:30','{\"id\":\"job-post-101\",\"customerId\":\"user-cust-2\",\"customerName\":\"Nadia Khan (FinTech Hub)\",\"customerPhone\":\"01819876543\",\"title\":\"Server Room Dual Split AC Chemical Servicing & Gas Top-up\",\"category\":\"ac\",\"description\":\"We have 2 units of 2-ton General Inverter split ACs in our server room in Banani Road 11. Temperature is rising and coils need deep chemical jet washing + gas top-up before weekend.\",\"area\":\"Banani\",\"address\":\"Road 11, Block D, Level 5, Banani, Dhaka\",\"urgency\":\"emergency\",\"budgetMin\":2500,\"budgetMax\":3500,\"status\":\"in_bidding\",\"createdAt\":\"2026-03-12 09:30\",\"preferredDate\":\"2026-03-12\",\"preferredTimeSlot\":\"2:00 PM - 4:00 PM\"}',0,'2026-11-23 02:56:04');
INSERT INTO `jobs` VALUES ('job-post-102','user-cust-1','Asif Rahman','01712345678','Ceiling Fan Noise Repair & 2 Wall Sockets Shorting Out','electrical','Living room Pak Fan ceiling fan has loud clicking noise, and 2 plug points in the kitchen spark when kettle is turned on. Need a certified electrician.','Dhanmondi','Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka','today',600,1000,'2026-03-12','4:00 PM - 6:00 PM','open',NULL,'2026-03-12 11:00','{\"id\":\"job-post-102\",\"customerId\":\"user-cust-1\",\"customerName\":\"Asif Rahman\",\"customerPhone\":\"01712345678\",\"title\":\"Ceiling Fan Noise Repair & 2 Wall Sockets Shorting Out\",\"category\":\"electrical\",\"description\":\"Living room Pak Fan ceiling fan has loud clicking noise, and 2 plug points in the kitchen spark when kettle is turned on. Need a certified electrician.\",\"area\":\"Dhanmondi\",\"address\":\"Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka\",\"urgency\":\"today\",\"budgetMin\":600,\"budgetMax\":1000,\"status\":\"open\",\"createdAt\":\"2026-03-12 11:00\",\"preferredDate\":\"2026-03-12\",\"preferredTimeSlot\":\"4:00 PM - 6:00 PM\"}',1,'2026-11-23 02:56:04');
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` varchar(60) NOT NULL,
  `target_user_id` varchar(50) DEFAULT NULL,
  `title` varchar(200) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `type` varchar(40) DEFAULT NULL,
  `related_id` varchar(60) DEFAULT NULL,
  `is_read` tinyint(1) DEFAULT 0,
  `created_at` varchar(40) DEFAULT NULL,
  `data` longtext NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_target` (`target_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES ('notif-1','user-cust-2','New Quotation Received','Tariqul Islam submitted a quote of ৳2,800 BDT for your Server Room AC Servicing job.','quote_received','job-post-101',0,'10 mins ago','{\"id\":\"notif-1\",\"targetUserId\":\"user-cust-2\",\"title\":\"New Quotation Received\",\"message\":\"Tariqul Islam submitted a quote of ৳2,800 BDT for your Server Room AC Servicing job.\",\"type\":\"quote_received\",\"linkTab\":\"my-bookings\",\"relatedId\":\"job-post-101\",\"createdAt\":\"10 mins ago\",\"read\":false}',0,'2026-11-23 02:56:04');
INSERT INTO `notifications` VALUES ('notif-2','user-cust-1','Technician En Route','Rafiqul Alam is on the way to Road 7/A, Dhanmondi for Circuit Breaker Troubleshooting.','booking_update','LR-BK-2026-104',0,'25 mins ago','{\"id\":\"notif-2\",\"targetUserId\":\"user-cust-1\",\"title\":\"Technician En Route\",\"message\":\"Rafiqul Alam is on the way to Road 7/A, Dhanmondi for Circuit Breaker Troubleshooting.\",\"type\":\"booking_update\",\"linkTab\":\"my-bookings\",\"relatedId\":\"LR-BK-2026-104\",\"createdAt\":\"25 mins ago\",\"read\":false}',1,'2026-11-23 02:56:04');
INSERT INTO `notifications` VALUES ('notif-3','user-cust-1','Review Requested','Your AC Master Jet Chemical Wash was completed. How was Tariqul Islam’s service?','review_received','LR-BK-2026-091',1,'Yesterday','{\"id\":\"notif-3\",\"targetUserId\":\"user-cust-1\",\"title\":\"Review Requested\",\"message\":\"Your AC Master Jet Chemical Wash was completed. How was Tariqul Islam’s service?\",\"type\":\"review_received\",\"linkTab\":\"my-bookings\",\"relatedId\":\"LR-BK-2026-091\",\"createdAt\":\"Yesterday\",\"read\":true}',2,'2026-11-23 02:56:04');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` varchar(60) NOT NULL,
  `booking_id` varchar(50) DEFAULT NULL,
  `reviewer_role` varchar(20) DEFAULT NULL,
  `reviewer_name` varchar(150) DEFAULT NULL,
  `target_id` varchar(50) DEFAULT NULL,
  `target_name` varchar(150) DEFAULT NULL,
  `target_role` varchar(20) DEFAULT NULL,
  `customer_area` varchar(100) DEFAULT NULL,
  `rating` int(11) DEFAULT NULL,
  `punctuality_rating` int(11) DEFAULT NULL,
  `skill_rating` int(11) DEFAULT NULL,
  `behavior_rating` int(11) DEFAULT NULL,
  `comment` text DEFAULT NULL,
  `service_title` varchar(200) DEFAULT NULL,
  `review_date` varchar(40) DEFAULT NULL,
  `verified_booking` tinyint(1) DEFAULT 1,
  `data` longtext NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_booking` (`booking_id`),
  KEY `idx_target` (`target_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES ('rev-1','LR-BK-2026-091','customer','Asif Rahman','tech-1','Tariqul Islam','technician','Dhanmondi',5,5,5,5,'Tariqul bhai arrived right at 11:00 AM with his own water jet machine and plastic sheeting to protect our sofa and walls. Both AC units are freezing cold now! Transparent billing with zero haggling.','AC Master Jet Chemical Wash','March 5, 2026',1,'{\"id\":\"rev-1\",\"bookingId\":\"LR-BK-2026-091\",\"reviewerRole\":\"customer\",\"reviewerId\":\"user-cust-1\",\"reviewerName\":\"Asif Rahman\",\"targetId\":\"tech-1\",\"targetName\":\"Tariqul Islam\",\"targetRole\":\"technician\",\"customerArea\":\"Dhanmondi\",\"rating\":5,\"punctualityRating\":5,\"skillRating\":5,\"behaviorRating\":5,\"comment\":\"Tariqul bhai arrived right at 11:00 AM with his own water jet machine and plastic sheeting to protect our sofa and walls. Both AC units are freezing cold now! Transparent billing with zero haggling.\",\"serviceTitle\":\"AC Master Jet Chemical Wash\",\"date\":\"March 5, 2026\",\"verifiedBooking\":true}',0,'2026-11-23 02:56:04');
INSERT INTO `reviews` VALUES ('rev-2','LR-BK-2026-074','customer','Dr. Sabrina Hossain','tech-1','Tariqul Islam','technician','Uttara',5,5,5,5,'Finally a verified platform in Dhaka! No more begging local caretakers for technicians who do not show up. Tariqul fixed the gas pressure leak in 45 minutes.','AC Gas Refill & Leak Fix','Feb 26, 2026',1,'{\"id\":\"rev-2\",\"bookingId\":\"LR-BK-2026-074\",\"reviewerRole\":\"customer\",\"reviewerId\":\"user-cust-3\",\"reviewerName\":\"Dr. Sabrina Hossain\",\"targetId\":\"tech-1\",\"targetName\":\"Tariqul Islam\",\"targetRole\":\"technician\",\"customerArea\":\"Uttara\",\"rating\":5,\"punctualityRating\":5,\"skillRating\":5,\"behaviorRating\":5,\"comment\":\"Finally a verified platform in Dhaka! No more begging local caretakers for technicians who do not show up. Tariqul fixed the gas pressure leak in 45 minutes.\",\"serviceTitle\":\"AC Gas Refill & Leak Fix\",\"date\":\"Feb 26, 2026\",\"verifiedBooking\":true}',2,'2026-11-23 02:56:04');
INSERT INTO `reviews` VALUES ('rev-3','LR-BK-2026-062','customer','Farhan Masud (Office Admin)','tech-2','Rafiqul Alam','technician','Mohammadpur',5,4,5,5,'Rafiqul Alam diagnosed a neutral fault in our 3-phase switchboard that two other local electricians could not find. Provided a proper itemized invoice. Highly recommended for corporate and homes.','Full House / Office Wiring Health Check','Feb 18, 2026',1,'{\"id\":\"rev-3\",\"bookingId\":\"LR-BK-2026-062\",\"reviewerRole\":\"customer\",\"reviewerId\":\"user-cust-4\",\"reviewerName\":\"Farhan Masud (Office Admin)\",\"targetId\":\"tech-2\",\"targetName\":\"Rafiqul Alam\",\"targetRole\":\"technician\",\"customerArea\":\"Mohammadpur\",\"rating\":5,\"punctualityRating\":4.8,\"skillRating\":5,\"behaviorRating\":5,\"comment\":\"Rafiqul Alam diagnosed a neutral fault in our 3-phase switchboard that two other local electricians could not find. Provided a proper itemized invoice. Highly recommended for corporate and homes.\",\"serviceTitle\":\"Full House / Office Wiring Health Check\",\"date\":\"Feb 18, 2026\",\"verifiedBooking\":true}',3,'2026-11-23 02:56:04');
INSERT INTO `reviews` VALUES ('rev-4','LR-BK-2026-051','customer','Mahmudul Hasan','tech-4','Kamal Hossain','technician','Gulshan 2',5,5,5,5,'Kamal fixed our IPS relay and battery connector smoothly. Arrived wearing shoe covers. 10/10 professionalism.','IPS Setup & Battery Wiring','Feb 12, 2026',1,'{\"id\":\"rev-4\",\"bookingId\":\"LR-BK-2026-051\",\"reviewerRole\":\"customer\",\"reviewerId\":\"user-cust-5\",\"reviewerName\":\"Mahmudul Hasan\",\"targetId\":\"tech-4\",\"targetName\":\"Kamal Hossain\",\"targetRole\":\"technician\",\"customerArea\":\"Gulshan 2\",\"rating\":5,\"punctualityRating\":5,\"skillRating\":5,\"behaviorRating\":5,\"comment\":\"Kamal fixed our IPS relay and battery connector smoothly. Arrived wearing shoe covers. 10/10 professionalism.\",\"serviceTitle\":\"IPS Setup & Battery Wiring\",\"date\":\"Feb 12, 2026\",\"verifiedBooking\":true}',4,'2026-11-23 02:56:04');
INSERT INTO `reviews` VALUES ('rev-flagged-demo','LR-BK-2026-033','customer','Spam Bot 2026','tech-3','Sumon Mia','technician','Tejgaon',1,1,1,1,'Horrible service do not call this guy call our third-party number 0199999999 for cheap discount repairs guaranteed.','Emergency AC Drain Pipe Fix','March 10, 2026',0,'{\"id\":\"rev-flagged-demo\",\"bookingId\":\"LR-BK-2026-033\",\"reviewerRole\":\"customer\",\"reviewerId\":\"fake-spammer-99\",\"reviewerName\":\"Spam Bot 2026\",\"targetId\":\"tech-3\",\"targetName\":\"Sumon Mia\",\"targetRole\":\"technician\",\"customerArea\":\"Tejgaon\",\"rating\":1,\"punctualityRating\":1,\"skillRating\":1,\"behaviorRating\":1,\"comment\":\"Horrible service do not call this guy call our third-party number 0199999999 for cheap discount repairs guaranteed.\",\"serviceTitle\":\"Emergency AC Drain Pipe Fix\",\"date\":\"March 10, 2026\",\"verifiedBooking\":false,\"flagged\":true,\"flagReason\":\"Commercial Spam & Inappropriate Content\",\"flagReportedBy\":\"Sumon Mia (Technician)\",\"flagReportedAt\":\"2026-03-10 14:22\",\"flagStatus\":\"pending\",\"hidden\":false}',5,'2026-11-23 02:56:04');
INSERT INTO `reviews` VALUES ('rev-tech-cust-1','LR-BK-2026-091','technician','Tariqul Islam','user-cust-1','Asif Rahman','customer','Dhanmondi',5,5,5,5,'Asif bhai was very cooperative and welcoming. Provided clear outdoor unit ladder access and water supply. Paid immediately upon testing. Highly recommended customer!','AC Master Jet Chemical Wash','March 5, 2026',1,'{\"id\":\"rev-tech-cust-1\",\"bookingId\":\"LR-BK-2026-091\",\"reviewerRole\":\"technician\",\"reviewerId\":\"tech-1\",\"reviewerName\":\"Tariqul Islam\",\"targetId\":\"user-cust-1\",\"targetName\":\"Asif Rahman\",\"targetRole\":\"customer\",\"customerArea\":\"Dhanmondi\",\"rating\":5,\"punctualityRating\":5,\"skillRating\":5,\"behaviorRating\":5,\"comment\":\"Asif bhai was very cooperative and welcoming. Provided clear outdoor unit ladder access and water supply. Paid immediately upon testing. Highly recommended customer!\",\"serviceTitle\":\"AC Master Jet Chemical Wash\",\"date\":\"March 5, 2026\",\"verifiedBooking\":true}',1,'2026-11-23 02:56:04');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` varchar(50) NOT NULL,
  `category` varchar(30) DEFAULT NULL,
  `title` varchar(200) DEFAULT NULL,
  `min_price` int(11) DEFAULT NULL,
  `max_price` int(11) DEFAULT NULL,
  `unit` varchar(50) DEFAULT NULL,
  `turnaround_time` varchar(60) DEFAULT NULL,
  `popular` tinyint(1) DEFAULT 0,
  `description` text DEFAULT NULL,
  `data` longtext NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES ('srv-ac-basic','ac','AC General Service & Filter Cleaning',450,700,'per unit','30 - 45 mins',0,'Air filter washing, cooling fin inspection, electrical terminal tightening, and temperature differential test.','{\"id\":\"srv-ac-basic\",\"category\":\"ac\",\"title\":\"AC General Service & Filter Cleaning\",\"titleBn\":\"এসি সাধারণ সার্ভিসিং ও ফিল্টার ওয়াশ\",\"iconName\":\"Fan\",\"description\":\"Air filter washing, cooling fin inspection, electrical terminal tightening, and temperature differential test.\",\"descriptionBn\":\"এয়ার ফিল্টার ধোয়া, কুলিং ফিন নিরীক্ষণ এবং সংযোগ ও কুলিং পাওয়ার পরীক্ষা।\",\"minPrice\":450,\"maxPrice\":700,\"unit\":\"per unit\",\"unitBn\":\"প্রতি ইউনিট\",\"turnaroundTime\":\"30 - 45 mins\",\"turnaroundTimeBn\":\"৩০ - ৪৫ মিনিট\",\"popular\":false}',1,'2026-11-23 02:56:04');
INSERT INTO `services` VALUES ('srv-ac-gas','ac','AC Refrigerant Gas Top-up & Leak Fix',1600,2800,'full recharge','1 - 2 hours',1,'Leak detection using nitrogen test, flare nut tightening, vacuuming, and authentic R410A / R32 / R22 refrigerant recharge.','{\"id\":\"srv-ac-gas\",\"category\":\"ac\",\"title\":\"AC Refrigerant Gas Top-up & Leak Fix\",\"titleBn\":\"এসি গ্যাস রিফিল ও লিকেজ মেরামত\",\"iconName\":\"Gauge\",\"description\":\"Leak detection using nitrogen test, flare nut tightening, vacuuming, and authentic R410A / R32 / R22 refrigerant recharge.\",\"descriptionBn\":\"লিকেজ পরীক্ষা, ভ্যাকুয়াম এবং আসল R410A / R32 / R22 রেফ্রিজারেন্ট গ্যাস রিচার্জ।\",\"minPrice\":1600,\"maxPrice\":2800,\"unit\":\"full recharge\",\"unitBn\":\"সম্পূর্ণ রিচার্জ\",\"turnaroundTime\":\"1 - 2 hours\",\"turnaroundTimeBn\":\"১ - ২ ঘণ্টা\",\"popular\":true}',2,'2026-11-23 02:56:04');
INSERT INTO `services` VALUES ('srv-ac-master','ac','AC Master Jet Chemical Wash',850,1400,'per 1.5 - 2 Ton unit','60 - 90 mins',1,'Deep high-pressure water jet cleaning for indoor and outdoor coils, blower, drain pipe flush and gas pressure check.','{\"id\":\"srv-ac-master\",\"category\":\"ac\",\"title\":\"AC Master Jet Chemical Wash\",\"titleBn\":\"এসি মাস্টার জেট কেমিক্যাল ওয়াশ\",\"iconName\":\"Wind\",\"description\":\"Deep high-pressure water jet cleaning for indoor and outdoor coils, blower, drain pipe flush and gas pressure check.\",\"descriptionBn\":\"উচ্চচাপের ওয়াটার জেট ও কেমিক্যাল দিয়ে ইনডোর ও আউটডোর ইউনিটের গভীর পরিষ্কার, ড্রেন পাইপ ফ্লাশ এবং গ্যাস প্রেশার চেক।\",\"minPrice\":850,\"maxPrice\":1400,\"unit\":\"per 1.5 - 2 Ton unit\",\"unitBn\":\"প্রতি ১.৫ - ২ টন ইউনিট\",\"turnaroundTime\":\"60 - 90 mins\",\"turnaroundTimeBn\":\"৬০ - ৯০ মিনিট\",\"popular\":true}',0,'2026-11-23 02:56:04');
INSERT INTO `services` VALUES ('srv-app-geyser','appliances','Geyser / Water Heater Repair & Fitting',600,1200,'per unit','45 - 60 mins',0,'Heating element replacement, thermostat adjustment, safety valve sealing, and non-return valve check.','{\"id\":\"srv-app-geyser\",\"category\":\"appliances\",\"title\":\"Geyser / Water Heater Repair & Fitting\",\"titleBn\":\"গিজার / ওয়াটার হিটার মেরামত ও ইনস্টলেশন\",\"iconName\":\"Flame\",\"description\":\"Heating element replacement, thermostat adjustment, safety valve sealing, and non-return valve check.\",\"descriptionBn\":\"হিটিং কয়েল পরিবর্তন, থার্মোস্ট্যাট পরীক্ষা ও নিরাপদ প্রেশার ভালভ ফিটিং।\",\"minPrice\":600,\"maxPrice\":1200,\"unit\":\"per unit\",\"unitBn\":\"প্রতি ইউনিট\",\"turnaroundTime\":\"45 - 60 mins\",\"turnaroundTimeBn\":\"৪৫ - ৬০ মিনিট\",\"popular\":false}',7,'2026-11-23 02:56:04');
INSERT INTO `services` VALUES ('srv-elec-db','electrical','Circuit Breaker & DB Box Troubleshooting',500,1100,'inspection & labor','45 - 60 mins',1,'Diagnosis of tripping breakers, loose neutral wires, MCB/ELCB replacement, and short circuit risk elimination.','{\"id\":\"srv-elec-db\",\"category\":\"electrical\",\"title\":\"Circuit Breaker & DB Box Troubleshooting\",\"titleBn\":\"সার্কিট ব্রেকার ও ডিস্ট্রিবিউশন বক্স মেরামত\",\"iconName\":\"Zap\",\"description\":\"Diagnosis of tripping breakers, loose neutral wires, MCB/ELCB replacement, and short circuit risk elimination.\",\"descriptionBn\":\"বারবার ব্রেকার ট্রিপ করা, লুজ নিউট্রাল ঠিক করা এবং নিরাপদ নতুন এমসিবি সংযোগ।\",\"minPrice\":500,\"maxPrice\":1100,\"unit\":\"inspection & labor\",\"unitBn\":\"পরিদর্শন ও শ্রম\",\"turnaroundTime\":\"45 - 60 mins\",\"turnaroundTimeBn\":\"৪৫ - ৬০ মিনিট\",\"popular\":true}',3,'2026-11-23 02:56:04');
INSERT INTO `services` VALUES ('srv-elec-fan','electrical','Ceiling Fan & Exhaust Fan Repair / Fitting',300,550,'per fan','30 mins',1,'Capacitor replacement, bearing noise greasing, hanging clamp safety check, regulator replacement.','{\"id\":\"srv-elec-fan\",\"category\":\"electrical\",\"title\":\"Ceiling Fan & Exhaust Fan Repair / Fitting\",\"titleBn\":\"সিলিং ফ্যান ও এগজস্ট ফ্যান মেরামত বা নতুন ফিটিং\",\"iconName\":\"RotateCw\",\"description\":\"Capacitor replacement, bearing noise greasing, hanging clamp safety check, regulator replacement.\",\"descriptionBn\":\"ক্যাপাসিটর পরিবর্তন, বিয়ারিং এর শব্দ দূরীকরণ ও নিরাপদ ঝুলানো পরীক্ষা।\",\"minPrice\":300,\"maxPrice\":550,\"unit\":\"per fan\",\"unitBn\":\"প্রতি ফ্যান\",\"turnaroundTime\":\"30 mins\",\"turnaroundTimeBn\":\"৩০ মিনিট\",\"popular\":true}',5,'2026-11-23 02:56:04');
INSERT INTO `services` VALUES ('srv-elec-ips','electrical','IPS / Inverter Battery & Wiring Setup',750,1500,'per setup','1 - 2 hours',0,'Separate line wiring for fan/lights, distilled water check, relay repair, and changeover switch servicing.','{\"id\":\"srv-elec-ips\",\"category\":\"electrical\",\"title\":\"IPS / Inverter Battery & Wiring Setup\",\"titleBn\":\"আইপিএস / ইনভার্টার সংযোগ ও ব্যাটারি চেক\",\"iconName\":\"BatteryCharging\",\"description\":\"Separate line wiring for fan/lights, distilled water check, relay repair, and changeover switch servicing.\",\"descriptionBn\":\"আইপিএস ব্যাকআপ লাইন সংযোগ, ব্যাটারি অ্যাসিড লেভেল পরীক্ষা এবং রিলে সার্ভিসিং।\",\"minPrice\":750,\"maxPrice\":1500,\"unit\":\"per setup\",\"unitBn\":\"প্রতি সেটআপ\",\"turnaroundTime\":\"1 - 2 hours\",\"turnaroundTimeBn\":\"১ - ২ ঘণ্টা\",\"popular\":false}',6,'2026-11-23 02:56:04');
INSERT INTO `services` VALUES ('srv-elec-wiring','electrical','Full House / Office Wiring Health Check',900,1800,'per flat / office unit','2 - 3 hours',0,'Megger earth resistance test, insulation health, phase balancing, socket load audit to avoid electrical fire hazards.','{\"id\":\"srv-elec-wiring\",\"category\":\"electrical\",\"title\":\"Full House / Office Wiring Health Check\",\"titleBn\":\"সম্পূর্ণ বাড়ি বা অফিস ওয়্যারিং চেক ও মেরামত\",\"iconName\":\"Cable\",\"description\":\"Megger earth resistance test, insulation health, phase balancing, socket load audit to avoid electrical fire hazards.\",\"descriptionBn\":\"মেগার টেস্ট, আর্থিং পরীক্ষা এবং শর্ট-সার্কিট বা আগুন লাগার ঝুঁকি নিরসন।\",\"minPrice\":900,\"maxPrice\":1800,\"unit\":\"per flat / office unit\",\"unitBn\":\"প্রতি ফ্ল্যাট / অফিস ইউনিট\",\"turnaroundTime\":\"2 - 3 hours\",\"turnaroundTimeBn\":\"২ - ৩ ঘণ্টা\",\"popular\":false}',4,'2026-11-23 02:56:04');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `technicians`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `technicians` (
  `id` varchar(50) NOT NULL,
  `name` varchar(150) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `primary_category` varchar(30) DEFAULT NULL,
  `experience_years` int(11) DEFAULT NULL,
  `nid_verified` tinyint(1) DEFAULT 0,
  `trade_certified` tinyint(1) DEFAULT 0,
  `rating` decimal(4,2) DEFAULT NULL,
  `total_reviews` int(11) DEFAULT 0,
  `completed_jobs` int(11) DEFAULT 0,
  `hourly_rate` int(11) DEFAULT NULL,
  `areas_served` text DEFAULT NULL,
  `verification_status` varchar(20) DEFAULT NULL,
  `availability` varchar(20) DEFAULT NULL,
  `data` longtext NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `technicians` WRITE;
/*!40000 ALTER TABLE `technicians` DISABLE KEYS */;
INSERT INTO `technicians` VALUES ('tech-1','Tariqul Islam','01911223344',NULL,'ac',9,1,1,4.90,68,142,600,'Mirpur (1-14), Dhanmondi, Mohammadpur, Uttara (Sectors 1-14)','verified','available','{\"id\":\"tech-1\",\"name\":\"Tariqul Islam\",\"nameBn\":\"তরিকুল ইসলাম\",\"avatar\":\"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80\",\"phone\":\"01911223344\",\"primaryCategory\":\"ac\",\"specialties\":[\"Inverter Split AC\",\"Master Jet Wash\",\"Gas Recharge (R32/R410A)\",\"Daikin & Gree Specialist\"],\"specialtiesBn\":[\"ইনভার্টার স্প্লিট এসি\",\"মাস্টার জেট ওয়াশ\",\"গ্যাস রিচার্জ\",\"ডাইকিন ও গ্রী বিশেষজ্ঞ\"],\"experienceYears\":9,\"nidVerified\":true,\"tradeCertified\":true,\"rating\":4.9,\"totalReviews\":68,\"completedJobs\":142,\"hourlyRate\":600,\"areasServed\":[\"Mirpur (1-14)\",\"Dhanmondi\",\"Mohammadpur\",\"Uttara (Sectors 1-14)\"],\"areasServedBn\":[\"মিরপুর (১-১৪)\",\"ধানমন্ডি\",\"মোহাম্মদপুর\",\"উত্তরা\"],\"bio\":\"Certified HVAC technician with 9 years of field experience in Dhaka. Trained under Bureau of Manpower & Employment Training (BMET). Dedicated to clean, punctual service with no hidden costs.\",\"bioBn\":\"ঢাকায় ৯ বছরের অভিজ্ঞতা সম্পন্ন সার্টিফাইড এসি টেকনিশিয়ান। বিএমইটি থেকে টেকনিক্যাল প্রশিক্ষণপ্রাপ্ত। পরিচ্ছন্ন ও বিশ্বস্ত সেবায় প্রতিশ্রুতিবদ্ধ।\",\"verificationStatus\":\"verified\",\"verificationDoc\":{\"nidNumber\":\"1989269450001248\",\"nidDocName\":\"NID_Tariqul_Islam_Verified.pdf\",\"tradeCertName\":\"HVAC_Trade_Certificate_BMET_2017.pdf\",\"submittedAt\":\"2026-01-14\"},\"availability\":\"available\",\"joinedDate\":\"Jan 2026\"}',0,'2026-11-23 02:56:04');
INSERT INTO `technicians` VALUES ('tech-2','Rafiqul Alam','01715566778',NULL,'electrical',12,1,1,4.85,94,198,500,'Dhanmondi, Mohammadpur, Old Dhaka (Lalbagh, Wari), Motijheel & Dilkusha','verified','available','{\"id\":\"tech-2\",\"name\":\"Rafiqul Alam\",\"nameBn\":\"রফিকুল আলম\",\"avatar\":\"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80\",\"phone\":\"01715566778\",\"primaryCategory\":\"electrical\",\"specialties\":[\"DB Box Balancing\",\"Full House Rewiring\",\"Short Circuit Clearance\",\"Industrial Safety\"],\"specialtiesBn\":[\"ডিস্ট্রিবিউশন বক্স মেরামত\",\"সম্পূর্ণ বাড়ির ওয়্যারিং\",\"শর্ট সার্কিট নিরসন\",\"সেফটি ইন্সপেকশন\"],\"experienceYears\":12,\"nidVerified\":true,\"tradeCertified\":true,\"rating\":4.85,\"totalReviews\":94,\"completedJobs\":198,\"hourlyRate\":500,\"areasServed\":[\"Dhanmondi\",\"Mohammadpur\",\"Old Dhaka (Lalbagh, Wari)\",\"Motijheel & Dilkusha\"],\"areasServedBn\":[\"ধানমন্ডি\",\"মোহাম্মদপুর\",\"পুরান ঢাকা\",\"মতিঝিল\"],\"bio\":\"Former senior electrician at Dhaka Electric Supply Company (DESCO) contractor. Expert in multi-story apartment electrical safety, earth-pit installation, and modern circuit protection.\",\"bioBn\":\"১২ বছরের অভিজ্ঞ সিনিয়র ইলেকট্রিশিয়ান। ডেসকো অনুমোদিত ওয়্যারিং ও বহুতল ভবনের বিদ্যুৎ নিরাপত্তার কাজে দক্ষ।\",\"verificationStatus\":\"verified\",\"verificationDoc\":{\"nidNumber\":\"1984269123849102\",\"nidDocName\":\"NID_Rafiqul_Alam_SmartCard.pdf\",\"tradeCertName\":\"Electrical_A_Class_License_DESCO.pdf\",\"submittedAt\":\"2026-01-20\"},\"availability\":\"available\",\"joinedDate\":\"Jan 2026\"}',1,'2026-11-23 02:56:04');
INSERT INTO `technicians` VALUES ('tech-3','Sumon Mia','01822334455',NULL,'ac',6,1,0,4.70,45,89,550,'Uttara (Sectors 1-14), Bashundhara R/A, Baridhara DOHS','verified','available','{\"id\":\"tech-3\",\"name\":\"Sumon Mia\",\"nameBn\":\"সুমন মিয়া\",\"avatar\":\"https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80\",\"phone\":\"01822334455\",\"primaryCategory\":\"ac\",\"specialties\":[\"Commercial Cassette AC\",\"Outdoor Unit Gas Leakage\",\"Cooling Coil Replacement\",\"Emergency Servicing\"],\"specialtiesBn\":[\"ক্যাসেট এসি সার্ভিসিং\",\"আউটডোর গ্যাস লিকেজ\",\"কুলিং কয়েল মেরামত\",\"জরুরি সার্ভিস\"],\"experienceYears\":6,\"nidVerified\":true,\"tradeCertified\":false,\"rating\":4.7,\"totalReviews\":45,\"completedJobs\":89,\"hourlyRate\":550,\"areasServed\":[\"Uttara (Sectors 1-14)\",\"Bashundhara R/A\",\"Baridhara DOHS\"],\"areasServedBn\":[\"উত্তরা (সেক্টর ১-১৪)\",\"বসুন্ধরা আ/এ\",\"বারিধারা ডিওএইচএস\"],\"bio\":\"Specialist in residential split & office cassette air conditioners. Fast response time in Northern Dhaka with full pressure washing gear and leak detection gauges.\",\"bioBn\":\"আবাসিক স্প্লিট ও অফিস ক্যাসেট এসির নির্ভরযোগ্য কারিগর। উত্তরা ও বসুন্ধরায় দ্রুত উপস্থিতির নিশ্চয়তা।\",\"verificationStatus\":\"verified\",\"verificationDoc\":{\"nidNumber\":\"1995269384729103\",\"nidDocName\":\"NID_Sumon_Mia.pdf\",\"submittedAt\":\"2026-02-05\"},\"availability\":\"available\",\"joinedDate\":\"Feb 2026\"}',2,'2026-11-23 02:56:04');
INSERT INTO `technicians` VALUES ('tech-4','Kamal Hossain','01633445566',NULL,'electrical',8,1,1,4.88,52,115,550,'Gulshan 1 & 2, Banani, Mohakhali & Tejgaon, Baridhara DOHS','verified','busy','{\"id\":\"tech-4\",\"name\":\"Kamal Hossain\",\"nameBn\":\"কামাল হোসেন\",\"avatar\":\"https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=300&q=80\",\"phone\":\"01633445566\",\"primaryCategory\":\"electrical\",\"specialties\":[\"IPS / Inverter Line Setup\",\"Ceiling Fan Balancing\",\"Luxury Light Fixtures\",\"Phase Inversion\"],\"specialtiesBn\":[\"আইপিএস লাইন সেটআপ\",\"সিলিং ফ্যান নয়েজ মুক্তকরণ\",\"আধুনিক লাইট ফিটিংস\",\"ফেজ ব্যালান্সিং\"],\"experienceYears\":8,\"nidVerified\":true,\"tradeCertified\":true,\"rating\":4.88,\"totalReviews\":52,\"completedJobs\":115,\"hourlyRate\":550,\"areasServed\":[\"Gulshan 1 & 2\",\"Banani\",\"Mohakhali & Tejgaon\",\"Baridhara DOHS\"],\"areasServedBn\":[\"গুলশান ১ ও ২\",\"বনানী\",\"মহাখালী\",\"বারিধারা\"],\"bio\":\"Polite, detail-oriented technician focused on diplomatic zones and upscale apartments in Gulshan and Banani. High safety protocols with insulated tools.\",\"bioBn\":\"গুলশান ও বনানী এলাকার আধুনিক ফ্ল্যাট ও কর্পোরেট অফিসের ওয়্যারিং ও আইপিএস কাজে বিশেষ অভিজ্ঞ।\",\"verificationStatus\":\"verified\",\"verificationDoc\":{\"nidNumber\":\"1991269018472911\",\"nidDocName\":\"NID_Kamal_Hossain.pdf\",\"tradeCertName\":\"Dhaka_Polytechnic_ShortCourse_Cert.pdf\",\"submittedAt\":\"2026-02-12\"},\"availability\":\"busy\",\"joinedDate\":\"Feb 2026\"}',3,'2026-11-23 02:56:04');
INSERT INTO `technicians` VALUES ('tech-5','Nasir Uddin','01555667788',NULL,'appliances',7,1,0,4.76,38,94,480,'Badda & Rampura, Malibagh, Mirpur (1-14), Mohammadpur','verified','available','{\"id\":\"tech-5\",\"name\":\"Nasir Uddin\",\"nameBn\":\"নাসির উদ্দিন\",\"avatar\":\"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80\",\"phone\":\"01555667788\",\"primaryCategory\":\"appliances\",\"specialties\":[\"Electric Geyser Element Repair\",\"Automatic Washing Machine Line\",\"Microwave Safety Earthing\",\"Kitchen Chimney\"],\"specialtiesBn\":[\"গিজার হিটিং কয়েল মেরামত\",\"ওয়াশিং মেশিন ইলেকট্রিক লাইন\",\"মাইক্রোওয়েভ আর্থিং\",\"কিচেন চিমনি\"],\"experienceYears\":7,\"nidVerified\":true,\"tradeCertified\":false,\"rating\":4.76,\"totalReviews\":38,\"completedJobs\":94,\"hourlyRate\":480,\"areasServed\":[\"Badda & Rampura\",\"Malibagh\",\"Mirpur (1-14)\",\"Mohammadpur\"],\"areasServedBn\":[\"বাড্ডা ও রামপুরা\",\"মালিবাগ\",\"মিরপুর\",\"মোহাম্মদপুর\"],\"bio\":\"Reliable household electrical appliance repairman. Experienced in all popular Bangladeshi water heater brands (Ariston, Haier, Gazi). Honest billing guaranteed.\",\"bioBn\":\"পানি গরম করার গিজার ও গৃহস্থালী ইলেকট্রনিক্স মেরামতে অভিজ্ঞ। সৎ ও নির্ভরযোগ্য সেবা।\",\"verificationStatus\":\"verified\",\"verificationDoc\":{\"nidNumber\":\"1993269550192837\",\"nidDocName\":\"NID_Nasir_Uddin.pdf\",\"submittedAt\":\"2026-02-28\"},\"availability\":\"available\",\"joinedDate\":\"Feb 2026\"}',4,'2026-11-23 02:56:04');
INSERT INTO `technicians` VALUES ('tech-6-pending','Monirul Islam','01799887766',NULL,'ac',4,0,0,0.00,0,0,450,'Mirpur (1-14), Uttara (Sectors 1-14)','pending','available','{\"id\":\"tech-6-pending\",\"name\":\"Monirul Islam\",\"nameBn\":\"মনিরুল ইসলাম\",\"avatar\":\"https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=300&q=80\",\"phone\":\"01799887766\",\"primaryCategory\":\"ac\",\"specialties\":[\"General AC Servicing\",\"Ductless Mini-Splits\"],\"specialtiesBn\":[\"সাধারণ এসি সার্ভিস\",\"ইনডোর ডাক্টলেস\"],\"experienceYears\":4,\"nidVerified\":false,\"tradeCertified\":false,\"rating\":0,\"totalReviews\":0,\"completedJobs\":0,\"hourlyRate\":450,\"areasServed\":[\"Mirpur (1-14)\",\"Uttara (Sectors 1-14)\"],\"areasServedBn\":[\"মিরপুর\",\"উত্তরা\"],\"bio\":\"Young AC technician recently moved to Dhaka. Eager to take residential jobs and earn a verified reputation.\",\"bioBn\":\"নতুন টেকনিশিয়ান হিসেবে ঢাকায় বিশ্বস্ততার সাথে কাজ করতে ইচ্ছুক। ভেরিফিকেশন পর্যালোচনার জন্য জমা দিয়েছি।\",\"verificationStatus\":\"pending\",\"verificationDoc\":{\"nidNumber\":\"1998269771029482\",\"nidDocName\":\"Monirul_Smart_NID_Front_Back.jpg\",\"submittedAt\":\"2026-03-01\"},\"availability\":\"available\",\"joinedDate\":\"Mar 2026\"}',5,'2026-11-23 02:56:04');
/*!40000 ALTER TABLE `technicians` ENABLE KEYS */;
UNLOCK TABLES;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(50) NOT NULL,
  `name` varchar(150) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `role` varchar(20) DEFAULT NULL,
  `customer_type` varchar(20) DEFAULT NULL,
  `area` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `data` longtext NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_phone` (`phone`),
  KEY `idx_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('admin-1','LocalRepair Operations Admin','admin@localrepair.com.bd','01700000000','admin',NULL,'Dhaka Central','House 14, Road 11, Banani, Dhaka','{\"id\":\"admin-1\",\"name\":\"LocalRepair Operations Admin\",\"nameBn\":\"লোকালরিপেয়ার এডমিন\",\"email\":\"admin@localrepair.com.bd\",\"phone\":\"01700000000\",\"role\":\"admin\",\"avatar\":\"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80\",\"area\":\"Dhaka Central\",\"address\":\"House 14, Road 11, Banani, Dhaka\"}',2,'2026-11-23 02:56:04');
INSERT INTO `users` VALUES ('user-cust-1','Asif Rahman','asif.rahman@dhakamail.com','01712345678','customer','household','Dhanmondi','Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka','{\"id\":\"user-cust-1\",\"name\":\"Asif Rahman\",\"nameBn\":\"আসিফ রহমান\",\"email\":\"asif.rahman@dhakamail.com\",\"phone\":\"01712345678\",\"role\":\"customer\",\"avatar\":\"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80\",\"area\":\"Dhanmondi\",\"address\":\"Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka\",\"customerType\":\"household\"}',0,'2026-11-23 02:56:04');
INSERT INTO `users` VALUES ('user-cust-2','Nadia Khan (FinTech Hub)','operations@fintechhub.bd','01819876543','customer','office','Banani','Road 11, Block D, Level 5, Banani, Dhaka','{\"id\":\"user-cust-2\",\"name\":\"Nadia Khan (FinTech Hub)\",\"nameBn\":\"নাদিয়া খান (ফিনটেক হাব)\",\"email\":\"operations@fintechhub.bd\",\"phone\":\"01819876543\",\"role\":\"customer\",\"avatar\":\"https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80\",\"area\":\"Banani\",\"address\":\"Road 11, Block D, Level 5, Banani, Dhaka\",\"customerType\":\"office\"}',1,'2026-11-23 02:56:04');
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

