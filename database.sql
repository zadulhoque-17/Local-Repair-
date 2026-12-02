-- LocalRepair Database Schema & Initial Data for MySQL / MariaDB (XAMPP phpMyAdmin)
-- Project: LocalRepair - Verified On-Demand Repair Marketplace

CREATE DATABASE IF NOT EXISTS `localrepair` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `localrepair`;

-- 1. Users Table (Customers & Admins)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) DEFAULT NULL,
  `phone` VARCHAR(20) NOT NULL UNIQUE,
  `role` ENUM('customer', 'technician', 'admin') NOT NULL DEFAULT 'customer',
  `customer_type` ENUM('household', 'office') DEFAULT 'household',
  `area` VARCHAR(100) NOT NULL DEFAULT 'Dhanmondi',
  `address` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Technicians Table
CREATE TABLE IF NOT EXISTS `technicians` (
  `id` VARCHAR(50) PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(20) NOT NULL UNIQUE,
  `email` VARCHAR(100) DEFAULT NULL,
  `avatar` VARCHAR(255) DEFAULT '',
  `primary_category` ENUM('ac', 'electrical', 'appliances') NOT NULL,
  `experience_years` INT NOT NULL DEFAULT 1,
  `nid_verified` TINYINT(1) NOT NULL DEFAULT 0,
  `trade_certified` TINYINT(1) NOT NULL DEFAULT 0,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  `total_reviews` INT NOT NULL DEFAULT 0,
  `completed_jobs` INT NOT NULL DEFAULT 0,
  `hourly_rate` INT NOT NULL DEFAULT 500,
  `areas_served` TEXT NOT NULL,
  `bio` TEXT DEFAULT NULL,
  `verification_status` ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
  `nid_number` VARCHAR(30) DEFAULT NULL,
  `nid_doc_name` VARCHAR(100) DEFAULT NULL,
  `trade_cert_name` VARCHAR(100) DEFAULT NULL,
  `availability` ENUM('available', 'busy', 'offline') NOT NULL DEFAULT 'available',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Services Table
CREATE TABLE IF NOT EXISTS `services` (
  `id` VARCHAR(50) PRIMARY KEY,
  `category` ENUM('ac', 'electrical', 'appliances') NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `min_price` INT NOT NULL,
  `max_price` INT NOT NULL,
  `turnaround_time` VARCHAR(50) NOT NULL,
  `popular` TINYINT(1) NOT NULL DEFAULT 0,
  `description` TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Bookings Table
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` VARCHAR(50) PRIMARY KEY,
  `customer_id` VARCHAR(50) NOT NULL,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `technician_id` VARCHAR(50) NOT NULL,
  `technician_name` VARCHAR(100) NOT NULL,
  `technician_phone` VARCHAR(20) NOT NULL,
  `service_title` VARCHAR(150) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `date` DATE NOT NULL,
  `time_slot` VARCHAR(50) NOT NULL,
  `area` VARCHAR(100) NOT NULL,
  `address` TEXT NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `estimated_min` INT NOT NULL,
  `estimated_max` INT NOT NULL,
  `final_amount` INT NOT NULL,
  `platform_fee` INT NOT NULL DEFAULT 50,
  `status` ENUM('pending', 'confirmed', 'technician_en_route', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  `payment_status` ENUM('unpaid', 'paid_online', 'cash_on_delivery') NOT NULL DEFAULT 'unpaid',
  `payment_method` VARCHAR(50) DEFAULT NULL,
  `transaction_id` VARCHAR(100) DEFAULT NULL,
  `paid_at` VARCHAR(50) DEFAULT NULL,
  `has_review` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Jobs Table
CREATE TABLE IF NOT EXISTS `jobs` (
  `id` VARCHAR(50) PRIMARY KEY,
  `customer_id` VARCHAR(50) NOT NULL,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `title` VARCHAR(150) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `description` TEXT NOT NULL,
  `area` VARCHAR(100) NOT NULL,
  `address` TEXT NOT NULL,
  `urgency` ENUM('emergency', 'today', 'flexible') NOT NULL DEFAULT 'today',
  `budget_min` INT NOT NULL,
  `budget_max` INT NOT NULL,
  `preferred_date` DATE DEFAULT NULL,
  `preferred_time_slot` VARCHAR(50) DEFAULT NULL,
  `status` ENUM('open', 'in_bidding', 'assigned', 'completed', 'cancelled') NOT NULL DEFAULT 'open',
  `assigned_technician_id` VARCHAR(50) DEFAULT NULL,
  `created_at` VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Job Bids Table
CREATE TABLE IF NOT EXISTS `job_bids` (
  `id` VARCHAR(50) PRIMARY KEY,
  `job_id` VARCHAR(50) NOT NULL,
  `technician_id` VARCHAR(50) NOT NULL,
  `technician_name` VARCHAR(100) NOT NULL,
  `technician_avatar` VARCHAR(255) DEFAULT '',
  `technician_rating` DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  `proposed_amount` INT NOT NULL,
  `estimated_hours` DECIMAL(3,1) NOT NULL DEFAULT 2.0,
  `cover_note` TEXT NOT NULL,
  `status` ENUM('pending', 'accepted', 'declined') NOT NULL DEFAULT 'pending',
  `created_at` VARCHAR(50) NOT NULL,
  FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Reviews Table
CREATE TABLE IF NOT EXISTS `reviews` (
  `id` VARCHAR(50) PRIMARY KEY,
  `booking_id` VARCHAR(50) NOT NULL,
  `technician_id` VARCHAR(50) NOT NULL,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_area` VARCHAR(100) NOT NULL,
  `rating` INT NOT NULL,
  `punctuality_rating` INT NOT NULL DEFAULT 5,
  `skill_rating` INT NOT NULL DEFAULT 5,
  `behavior_rating` INT NOT NULL DEFAULT 5,
  `comment` TEXT NOT NULL,
  `service_title` VARCHAR(150) NOT NULL,
  `date` VARCHAR(50) NOT NULL,
  `verified_booking` TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================================
-- INITIAL SEED DATA
-- ========================================================

-- Seed Users
INSERT INTO `users` (`id`, `name`, `email`, `phone`, `role`, `customer_type`, `area`, `address`, `created_at`) VALUES
('cust-1', 'Asif Rahman', 'asif@gmail.com', '01712345678', 'customer', 'household', 'Dhanmondi', 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka', '2026-03-01 10:00:00'),
('cust-2', 'Nadia Khan', 'nadia@fintechhub.bd', '01819876543', 'customer', 'office', 'Banani', 'Road 11, Block D, Level 5, Banani, Dhaka', '2026-03-02 11:30:00'),
('admin-1', 'LocalRepair Operations Admin', 'admin@localrepair.com.bd', '01700000000', 'admin', 'office', 'Dhaka Central', 'House 14, Road 11, Banani, Dhaka', '2026-01-01 09:00:00')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- Seed Technicians
INSERT INTO `technicians` (`id`, `name`, `phone`, `email`, `avatar`, `primary_category`, `experience_years`, `nid_verified`, `trade_certified`, `rating`, `total_reviews`, `completed_jobs`, `hourly_rate`, `areas_served`, `bio`, `verification_status`, `nid_number`, `nid_doc_name`, `trade_cert_name`, `availability`) VALUES
('tech-1', 'Tariqul Islam', '01911223344', 'tariqul@gmail.com', '', 'ac', 9, 1, 1, 4.90, 68, 142, 600, 'Dhanmondi, Mirpur (1-14), Mohammadpur, Uttara (Sectors 1-14)', 'BMET certified HVAC technician with 9 years of hands-on experience in residential split and office cassette AC systems.', 'verified', '1989269450001248', 'NID_Tariqul_SmartCard.pdf', 'BMET_HVAC_Trade_Level2.pdf', 'available'),
('tech-2', 'Rafiqul Alam', '01715566778', 'rafiqul@gmail.com', '', 'electrical', 12, 1, 1, 4.85, 94, 198, 500, 'Dhanmondi, Mohammadpur, Old Dhaka (Lalbagh, Wari), Motijheel & Dilkusha', 'Former senior DESCO electrical technician specializing in modern distribution panels, earthing testing, and apartment electrical safety.', 'verified', '1984269123849102', 'NID_Rafiqul_Alam.pdf', 'DESCO_License_Grade_A.pdf', 'available'),
('tech-3', 'Sumon Mia', '01822334455', 'sumon@gmail.com', '', 'ac', 6, 1, 0, 4.70, 45, 89, 550, 'Uttara (Sectors 1-14), Bashundhara R/A, Baridhara DOHS', 'Prompt response specialist for Northern Dhaka residential and corporate air conditioning units.', 'verified', '1995269384729103', 'NID_Sumon_Mia.pdf', NULL, 'available'),
('tech-4', 'Kamal Hossain', '01633445566', 'kamal@gmail.com', '', 'electrical', 8, 1, 1, 4.88, 52, 115, 550, 'Gulshan 1 & 2, Banani, Baridhara DOHS, Mohakhali & Tejgaon', 'Courteous residential and corporate electrician in Gulshan and Banani. Insulated tool kits and strict safety precautions.', 'verified', '1991269018472911', 'NID_Kamal_Smart.pdf', 'Dhaka_Polytechnic_ShortCourse.pdf', 'available'),
('tech-5', 'Nasir Uddin', '01555667788', 'nasir@gmail.com', '', 'appliances', 7, 1, 0, 4.76, 38, 94, 480, 'Badda & Rampura, Mirpur (1-14), Mohammadpur, Malibagh', 'Reliable water heater and home appliance technician. Honest diagnostic rates with zero hidden parts markup.', 'verified', '1993269550192837', 'NID_Nasir_Uddin.pdf', NULL, 'available'),
('tech-pending-1', 'Monirul Islam', '01799887766', 'monirul@gmail.com', '', 'ac', 4, 0, 0, 0.00, 0, 0, 450, 'Mirpur (1-14), Uttara (Sectors 1-14)', 'Newly registered technician awaiting admin NID check and trade verification.', 'pending', '1998269771029482', 'Monirul_Smart_NID_Front_Back.jpg', NULL, 'available')
ON DUPLICATE KEY UPDATE `name`=VALUES(`name`);

-- Seed Services
INSERT INTO `services` (`id`, `category`, `title`, `min_price`, `max_price`, `turnaround_time`, `popular`, `description`) VALUES
('srv-ac-master', 'ac', 'AC Master Jet Chemical Wash', 850, 1400, '60 - 90 mins', 1, 'High-pressure water jet deep cleaning for indoor & outdoor units, anti-fungal chemical flush, and gas pressure test.'),
('srv-ac-gas', 'ac', 'AC Gas Top-up & Leak Fix', 1600, 2800, '1 - 2 hours', 1, 'Nitrogen leak detection, copper flare tightening, vacuuming, and authentic R410A / R32 recharge.'),
('srv-elec-db', 'electrical', 'Circuit Breaker & DB Box Troubleshooting', 500, 1100, '45 - 60 mins', 1, 'Tripping breaker resolution, phase balancing, neutral loop check, and MCB replacement.'),
('srv-elec-wiring', 'electrical', 'Full House / Office Wiring Health Check', 900, 1800, '2 - 3 hours', 0, 'Megger earth resistance test, insulation health, socket load balancing, and fire hazard prevention.'),
('srv-elec-fan', 'electrical', 'Ceiling Fan & Exhaust Fan Repair / Fitting', 300, 550, '30 mins', 1, 'Capacitor replacement, bearing noise greasing, hanging clamp safety test.'),
('srv-elec-ips', 'electrical', 'IPS / Inverter Battery & Wiring Setup', 750, 1500, '1 - 2 hours', 0, 'Separate line wiring for fan/lights, battery acid level check, changeover switch servicing.'),
('srv-app-geyser', 'appliances', 'Geyser / Water Heater Repair & Fitting', 600, 1200, '45 - 60 mins', 0, 'Heating element replacement, thermostat adjustment, safety valve sealing.')
ON DUPLICATE KEY UPDATE `title`=VALUES(`title`);

-- Seed Bookings
INSERT INTO `bookings` (`id`, `customer_id`, `customer_name`, `customer_phone`, `technician_id`, `technician_name`, `technician_phone`, `service_title`, `category`, `date`, `time_slot`, `area`, `address`, `notes`, `estimated_min`, `estimated_max`, `final_amount`, `platform_fee`, `status`, `payment_status`, `payment_method`, `transaction_id`, `paid_at`, `has_review`, `created_at`) VALUES
('LR-BK-2026-091', 'cust-1', 'Asif Rahman', '01712345678', 'tech-1', 'Tariqul Islam', '01911223344', 'AC Master Jet Chemical Wash', 'ac', '2026-03-05', '11:00 AM - 1:00 PM', 'Dhanmondi', 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka', 'Master bedroom split AC cooling is low.', 850, 1400, 1100, 50, 'completed', 'paid_online', 'bkash', 'TRX9X2K4891M', '2026-03-05 13:10', 1, '2026-03-04 15:30'),
('LR-BK-2026-104', 'cust-1', 'Asif Rahman', '01712345678', 'tech-2', 'Rafiqul Alam', '01715566778', 'Circuit Breaker & DB Box Troubleshooting', 'electrical', '2026-03-12', '3:00 PM - 5:00 PM', 'Dhanmondi', 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka', 'Main MCB trips whenever geyser turns on.', 500, 1100, 750, 50, 'technician_en_route', 'unpaid', NULL, NULL, NULL, 0, '2026-03-11 10:15')
ON DUPLICATE KEY UPDATE `status`=VALUES(`status`);

-- Seed Jobs
INSERT INTO `jobs` (`id`, `customer_id`, `customer_name`, `customer_phone`, `title`, `category`, `description`, `area`, `address`, `urgency`, `budget_min`, `budget_max`, `preferred_date`, `preferred_time_slot`, `status`, `assigned_technician_id`, `created_at`) VALUES
('job-101', 'cust-2', 'Nadia Khan (FinTech Hub)', '01819876543', 'Server Room Dual Split AC Jet Wash & Gas Check', 'ac', 'Need immediate deep jet wash for 2 units of 2-ton General Inverter split ACs in our Banani tech office.', 'Banani', 'Road 11, Block D, Level 5, Banani, Dhaka', 'emergency', 2200, 3200, '2026-03-12', '2:00 PM - 4:00 PM', 'in_bidding', NULL, '2026-03-12 09:30'),
('job-102', 'cust-1', 'Asif Rahman', '01712345678', 'Ceiling Fan Noise & 2 Sparking Wall Plugs', 'electrical', 'Living room fan bearing clicking, kitchen dual plug socket sparking when kettle connected.', 'Dhanmondi', 'Road 7/A, House 24, Flat 4B, Dhanmondi, Dhaka', 'today', 600, 1000, '2026-03-12', '4:00 PM - 6:00 PM', 'open', NULL, '2026-03-12 11:00')
ON DUPLICATE KEY UPDATE `status`=VALUES(`status`);

-- Seed Job Bids
INSERT INTO `job_bids` (`id`, `job_id`, `technician_id`, `technician_name`, `technician_avatar`, `technician_rating`, `proposed_amount`, `estimated_hours`, `cover_note`, `status`, `created_at`) VALUES
('bid-1', 'job-101', 'tech-1', 'Tariqul Islam', '', 4.90, 2600, 2.5, 'Available today by 2:00 PM. High pressure jet washer and genuine R410A gas canister ready.', 'pending', '2026-03-12 10:05')
ON DUPLICATE KEY UPDATE `proposed_amount`=VALUES(`proposed_amount`);

-- Seed Reviews
INSERT INTO `reviews` (`id`, `booking_id`, `technician_id`, `customer_name`, `customer_area`, `rating`, `punctuality_rating`, `skill_rating`, `behavior_rating`, `comment`, `service_title`, `date`, `verified_booking`) VALUES
('rev-1', 'LR-BK-2026-091', 'tech-1', 'Asif Rahman', 'Dhanmondi', 5, 5, 5, 5, 'Tariqul bhai arrived on time with complete floor protection and high pressure jet equipment. Both ACs are blowing ice-cold air. Clear upfront bill with no haggling.', 'AC Master Jet Chemical Wash', 'March 5, 2026', 1),
('rev-2', 'LR-BK-2026-084', 'tech-2', 'Dr. Sabrina Hossain', 'Uttara', 5, 5, 5, 5, 'Rafiqul solved our tripping MCB problem in 40 minutes. Insulated tools and clean workmanship. Highly recommended.', 'Circuit Breaker & DB Box Troubleshooting', 'Feb 26, 2026', 1)
ON DUPLICATE KEY UPDATE `comment`=VALUES(`comment`);
