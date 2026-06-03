-- Seed parking bays for Smart Parking System
-- Database: parking-database
-- Run in MySQL Workbench or: mysql -u root -p parking-database < scripts/seed-parking-slots.sql

USE `parking-database`;

-- Car bays (Level A)
INSERT INTO parking_slot (slot_number, slot_type, status) VALUES
('A1', 'CAR', 'AVAILABLE'),
('A2', 'CAR', 'AVAILABLE'),
('A3', 'CAR', 'AVAILABLE'),
('A4', 'CAR', 'AVAILABLE'),
('A5', 'CAR', 'AVAILABLE'),
('A6', 'CAR', 'AVAILABLE');

-- Motorcycle / bike bays (Level B)
INSERT INTO parking_slot (slot_number, slot_type, status) VALUES
('B1', 'BIKE', 'AVAILABLE'),
('B2', 'BIKE', 'AVAILABLE'),
('B3', 'BIKE', 'AVAILABLE'),
('B4', 'BIKE', 'AVAILABLE'),
('B5', 'BIKE', 'AVAILABLE'),
('B6', 'BIKE', 'AVAILABLE');

-- Auto / rickshaw bays (Level R) — billed as truck tier in fee calculator
INSERT INTO parking_slot (slot_number, slot_type, status) VALUES
('R1', 'AUTO', 'AVAILABLE'),
('R2', 'AUTO', 'AVAILABLE'),
('R3', 'AUTO', 'AVAILABLE'),
('R4', 'AUTO', 'AVAILABLE');

SELECT slot_type, status, COUNT(*) AS count
FROM parking_slot
GROUP BY slot_type, status
ORDER BY slot_type;

SELECT id, slot_number, slot_type, status FROM parking_slot ORDER BY slot_type, slot_number;
