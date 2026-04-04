-- Create database
CREATE DATABASE IF NOT EXISTS disaster_management;
USE disaster_management;

-- Create Tables
CREATE TABLE DISASTER (
    disaster_id INT AUTO_INCREMENT PRIMARY KEY,
    type VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    severity VARCHAR(50) NOT NULL,
    description TEXT
);

CREATE TABLE LOCATION (
    location_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    district VARCHAR(100) NOT NULL,
    disaster_id INT NOT NULL,
    FOREIGN KEY (disaster_id) REFERENCES DISASTER(disaster_id) ON DELETE CASCADE
);

CREATE TABLE RESCUE_TEAM (
    team_id INT AUTO_INCREMENT PRIMARY KEY,
    team_name VARCHAR(100) NOT NULL,
    leader VARCHAR(100),
    contact VARCHAR(50),
    specialization VARCHAR(100),
    total_members INT DEFAULT 10
);

CREATE TABLE RESOURCE (
    resource_id INT AUTO_INCREMENT PRIMARY KEY,
    resource_name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    quantity INT DEFAULT 0
);

CREATE TABLE SHELTER (
    shelter_id INT AUTO_INCREMENT PRIMARY KEY,
    shelter_name VARCHAR(255) NOT NULL,
    capacity INT DEFAULT 0,
    location VARCHAR(255) NOT NULL,
    facility_code VARCHAR(6) UNIQUE NOT NULL
);

CREATE TABLE VICTIM (
    victim_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    age INT,
    gender VARCHAR(20),
    injury VARCHAR(255),
    status VARCHAR(50),
    location_id INT NOT NULL,
    shelter_id INT,
    FOREIGN KEY (location_id) REFERENCES LOCATION(location_id) ON DELETE CASCADE,
    FOREIGN KEY (shelter_id) REFERENCES SHELTER(shelter_id) ON DELETE SET NULL
);

CREATE TABLE Operates_on (
    location_id INT NOT NULL,
    team_id INT NOT NULL,
    mission_code VARCHAR(6) UNIQUE NOT NULL,
    deployed_members INT DEFAULT 0,
    PRIMARY KEY (location_id, team_id),
    FOREIGN KEY (location_id) REFERENCES LOCATION(location_id) ON DELETE CASCADE,
    FOREIGN KEY (team_id) REFERENCES RESCUE_TEAM(team_id) ON DELETE CASCADE
);

CREATE TABLE Utilize (
    disaster_id INT NOT NULL,
    resource_id INT NOT NULL,
    PRIMARY KEY (disaster_id, resource_id),
    FOREIGN KEY (disaster_id) REFERENCES DISASTER(disaster_id) ON DELETE CASCADE,
    FOREIGN KEY (resource_id) REFERENCES RESOURCE(resource_id) ON DELETE CASCADE
);

CREATE TABLE SYSTEM_USERS (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'Admin'
);

CREATE TABLE MISSING_PERSON_REPORT (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    disaster_id INT NOT NULL,
    reporter_name VARCHAR(100),
    reporter_contact VARCHAR(100) NOT NULL,
    victim_name VARCHAR(100) NOT NULL,
    victim_age INT,
    victim_gender VARCHAR(20),
    last_known_location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Investigating',
    FOREIGN KEY (disaster_id) REFERENCES DISASTER(disaster_id) ON DELETE CASCADE
);

-- Creating the Views
CREATE OR REPLACE VIEW vw_public_disasters AS
SELECT disaster_id, type, date, severity, description FROM DISASTER;

CREATE OR REPLACE VIEW vw_public_shelters AS
SELECT shelter_name AS name, location, capacity 
FROM SHELTER 
WHERE capacity > 0;

-- SEED DATA --
-- Admin User
INSERT IGNORE INTO SYSTEM_USERS (username, password_hash, role) VALUES ('admin', '$2b$10$C.qQQfVHa2ZSyozUb3IWbO1khYwUBiXCig9QYwl9kKy6Z6wiHQMVS', 'Admin');

-- Disasters
INSERT INTO DISASTER (type, date, severity, description) VALUES 
('Flood', '2026-03-20', 'High', 'Severe flash flooding due to heavy rainfall.'),
('Earthquake', '2026-04-01', 'Medium', 'Magnitude 5.8 earthquake tremor.');

-- Locations
INSERT INTO LOCATION (name, district, disaster_id) VALUES 
('North Valley', 'Sector 7', 1),
('Eastside Residential', 'Sector 4', 2);

-- Rescue Teams
INSERT INTO RESCUE_TEAM (team_name, leader, contact, specialization) VALUES 
('Delta Squad', 'Captain Miller', '555-0192', 'Water Rescue'),
('Echo Recon', 'Lt. Dan', '555-0841', 'Urban Search & Rescue');

-- Operations Mapping (The Mission Code)
-- Gives 'Delta Squad' access to 'North Valley' with code FLOOD1
INSERT IGNORE INTO Operates_on (location_id, team_id, mission_code, deployed_members) VALUES 
(1, 1, 'FLOOD1', 10);

-- Shelters
INSERT INTO SHELTER (shelter_name, capacity, location, facility_code) VALUES 
('Central High School Gym', 150, 'Downtown Sector 1', 'SHEL11'),
('Community Center', 20, 'Sector 7', 'SHEL22');

-- Victims
INSERT INTO VICTIM (name, age, gender, injury, status, location_id, shelter_id) VALUES 
('John Doe', 42, 'Male', 'Minor laceration', 'Stable', 1, 1),
('Jane Smith', 28, 'Female', 'Hypothermia', 'Stable', 1, NULL),
('Sammy Davis', 8, 'Male', 'None', 'Healthy', 2, 2);

-- Resources
INSERT INTO RESOURCE (resource_name, type, quantity) VALUES 
('Bottled Water', 'Supplies', 5000),
('Medical Kits', 'Equipment', 200),
('Blankets', 'Supplies', 1000);

-- Utilization Log
INSERT IGNORE INTO Utilize (disaster_id, resource_id) VALUES 
(1, 1), (1, 3), (2, 2);
