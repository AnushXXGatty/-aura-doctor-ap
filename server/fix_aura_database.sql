/* 
   Aura Health Database Fix Script
   Run this in your phpMyAdmin SQL tab to ensure everything is perfectly set up.
*/

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;

-- Ensure status column exists in orders table
ALTER TABLE `orders` 
ADD COLUMN IF NOT EXISTS `status` VARCHAR(50) DEFAULT 'pending' AFTER `total_amount`;

-- Ensure status column exists in appointments table
ALTER TABLE `appointments` 
ADD COLUMN IF NOT EXISTS `status` VARCHAR(50) DEFAULT 'pending' AFTER `time`;

-- Ensure all current orders have a valid status
UPDATE `orders` SET `status` = 'pending' WHERE `status` IS NULL;

-- Ensure all current appointments have a valid status
UPDATE `appointments` SET `status` = 'confirmed' WHERE `status` IS NULL;

-- (Optional) Example: Cancel a specific order if you want to test
-- UPDATE `orders` SET `status` = 'cancelled' WHERE `id` = 6;

COMMIT;
