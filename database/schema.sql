-- Yash Rest Inn Hotel Management Database Schema
-- This file contains the complete database structure for the hotel management system

-- Create database
CREATE DATABASE IF NOT EXISTS yash_rest_inn;
USE yash_rest_inn;

-- Users table for admin authentication
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    role ENUM('admin', 'manager', 'staff') DEFAULT 'staff',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Room types table
CREATE TABLE room_types (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    max_adults INT NOT NULL DEFAULT 2,
    max_children INT NOT NULL DEFAULT 0,
    base_price_ac DECIMAL(10, 2) NOT NULL,
    base_price_non_ac DECIMAL(10, 2) NOT NULL,
    amenities JSON,
    images JSON,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Individual rooms table
CREATE TABLE rooms (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_number VARCHAR(20) UNIQUE NOT NULL,
    room_type_id INT NOT NULL,
    floor_number INT,
    is_available BOOLEAN DEFAULT TRUE,
    is_maintenance BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE
);

-- Guests table
CREATE TABLE guests (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100),
    phone VARCHAR(20),
    address TEXT,
    nationality VARCHAR(50),
    id_type ENUM('passport', 'national_id', 'driving_license') DEFAULT 'passport',
    id_number VARCHAR(50),
    date_of_birth DATE,
    special_requests TEXT,
    preferences JSON,
    total_bookings INT DEFAULT 0,
    last_visit DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bookings table
CREATE TABLE bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    booking_reference VARCHAR(20) UNIQUE NOT NULL,
    guest_id INT NOT NULL,
    room_id INT NOT NULL,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    adults INT NOT NULL DEFAULT 1,
    children INT NOT NULL DEFAULT 0,
    room_type ENUM('ac', 'non_ac') NOT NULL,
    total_nights INT NOT NULL,
    room_rate DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show') DEFAULT 'pending',
    booking_source ENUM('website', 'phone', 'walk_in', 'agent', 'other') DEFAULT 'website',
    special_requests TEXT,
    notes TEXT,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (guest_id) REFERENCES guests(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Payments table
CREATE TABLE payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    booking_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('cash', 'credit_card', 'debit_card', 'bank_transfer', 'mobile_wallet', 'other') NOT NULL,
    payment_gateway VARCHAR(50),
    transaction_id VARCHAR(100),
    payment_status ENUM('pending', 'completed', 'failed', 'refunded', 'partial_refund') DEFAULT 'pending',
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Room availability table for tracking availability
CREATE TABLE room_availability (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_id INT NOT NULL,
    date DATE NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    booking_id INT,
    reason VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    UNIQUE KEY unique_room_date (room_id, date)
);

-- Pricing rules table
CREATE TABLE pricing_rules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    room_type_id INT NOT NULL,
    rule_type ENUM('seasonal', 'weekend', 'holiday', 'promotion', 'group') NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'),
    price_multiplier DECIMAL(3, 2) DEFAULT 1.00,
    fixed_price DECIMAL(10, 2),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE CASCADE
);

-- Content management table
CREATE TABLE content (
    id INT PRIMARY KEY AUTO_INCREMENT,
    content_type ENUM('homepage', 'rooms', 'facilities', 'gallery', 'about', 'contact') NOT NULL,
    section VARCHAR(100) NOT NULL,
    title VARCHAR(200),
    content TEXT,
    meta_description TEXT,
    meta_keywords TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Media table for images and files
CREATE TABLE media (
    id INT PRIMARY KEY AUTO_INCREMENT,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size INT NOT NULL,
    alt_text VARCHAR(200),
    caption TEXT,
    content_id INT,
    is_featured BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (content_id) REFERENCES content(id) ON DELETE CASCADE
);

-- Settings table for hotel configuration
CREATE TABLE settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type ENUM('text', 'number', 'boolean', 'json') DEFAULT 'text',
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Audit log table for tracking changes
CREATE TABLE audit_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    table_name VARCHAR(50) NOT NULL,
    record_id INT NOT NULL,
    action ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    old_values JSON,
    new_values JSON,
    user_id INT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert default admin user
INSERT INTO users (username, email, password_hash, first_name, last_name, role) VALUES
('admin', 'admin@yashrestinn.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'admin');

-- Insert default room types
INSERT INTO room_types (name, description, max_adults, max_children, base_price_ac, base_price_non_ac, amenities) VALUES
('Single Room', 'Comfortable single room with modern amenities, perfect for solo travelers.', 1, 0, 4500.00, 4000.00, 
 JSON_ARRAY('Air Conditioning', 'Free WiFi', 'TV', 'Private Bathroom', 'Bidet', 'Shower', 'Complimentary Toiletries', 'Ceiling Fan')),

('Luxury Double Room', 'Spacious luxury double room with modern amenities, perfect for couples.', 2, 1, 6000.00, 5500.00,
 JSON_ARRAY('Air Conditioning', 'Free WiFi', 'TV', 'Private Bathroom', 'Bidet', 'Shower', 'Complimentary Toiletries', 'Ceiling Fan', 'Mini Fridge', 'Room Service')),

('Deluxe Triple Room', 'Spacious deluxe triple room perfect for families or groups of three.', 3, 2, 6500.00, 6000.00,
 JSON_ARRAY('Air Conditioning', 'Free WiFi', 'TV', 'Private Bathroom', 'Bidet', 'Shower', 'Complimentary Toiletries', 'Ceiling Fan', 'Mini Fridge', 'Room Service', 'Extra Bedding'));

-- Insert sample rooms
INSERT INTO rooms (room_number, room_type_id, floor_number) VALUES
('S101', 1, 1), ('S102', 1, 1), ('S103', 1, 1), ('S104', 1, 1), ('S105', 1, 1),
('D201', 2, 2), ('D202', 2, 2), ('D203', 2, 2),
('T301', 3, 3), ('T302', 3, 3);

-- Insert default settings
INSERT INTO settings (setting_key, setting_value, setting_type, description) VALUES
('hotel_name', 'Yash Rest Inn', 'text', 'Hotel name'),
('hotel_address', '270, Lewis Pl, Negombo 11410, Sri Lanka', 'text', 'Hotel address'),
('hotel_phone', '+94 70 154 4362', 'text', 'Primary phone number'),
('hotel_email', 'yashrestinn@gmail.com', 'text', 'Hotel email address'),
('check_in_time', '14:00', 'text', 'Standard check-in time'),
('check_out_time', '11:00', 'text', 'Standard check-out time'),
('currency', 'LKR', 'text', 'Default currency'),
('tax_rate', '0.15', 'number', 'Tax rate (15%)'),
('booking_advance_days', '30', 'number', 'Maximum advance booking days'),
('cancellation_hours', '24', 'number', 'Cancellation notice in hours');

-- Insert default content
INSERT INTO content (content_type, section, title, content, created_by) VALUES
('homepage', 'hero_title', 'Hero Title', 'Stay in the midst of nature', 1),
('homepage', 'hero_subtitle', 'Hero Subtitle', 'Where Comfort Meets Affordability in the Heart of Negombo', 1),
('homepage', 'about_text', 'About Text', 'Located just a 9-minute walk from Browns Beach, Yash Rest Inn offers comfortable rooms equipped with a bidet, shower, and complimentary toiletries. It also features an on-site restaurant serving affordable breakfast, lunch, and dinner.', 1),
('about', 'description', 'About Description', 'Our opulent hotel offers guests an unforgettable, refined luxury experience and impeccable service.', 1);

-- Create indexes for better performance
CREATE INDEX idx_bookings_guest_id ON bookings(guest_id);
CREATE INDEX idx_bookings_room_id ON bookings(room_id);
CREATE INDEX idx_bookings_dates ON bookings(check_in_date, check_out_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_room_availability_date ON room_availability(date);
CREATE INDEX idx_room_availability_room_date ON room_availability(room_id, date);
CREATE INDEX idx_payments_booking_id ON payments(booking_id);
CREATE INDEX idx_audit_log_table_record ON audit_log(table_name, record_id);
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at);

-- Create views for common queries
CREATE VIEW booking_summary AS
SELECT 
    b.id,
    b.booking_reference,
    CONCAT(g.first_name, ' ', g.last_name) AS guest_name,
    g.email,
    g.phone,
    rt.name AS room_type,
    r.room_number,
    b.check_in_date,
    b.check_out_date,
    b.total_nights,
    b.total_amount,
    b.status,
    b.created_at
FROM bookings b
JOIN guests g ON b.guest_id = g.id
JOIN rooms r ON b.room_id = r.id
JOIN room_types rt ON r.room_type_id = rt.id;

CREATE VIEW room_occupancy AS
SELECT 
    r.id,
    r.room_number,
    rt.name AS room_type,
    COUNT(b.id) AS total_bookings,
    SUM(b.total_nights) AS total_nights_booked,
    AVG(b.total_amount) AS average_booking_value
FROM rooms r
JOIN room_types rt ON r.room_type_id = rt.id
LEFT JOIN bookings b ON r.id = b.room_id AND b.status IN ('confirmed', 'checked_in', 'checked_out')
GROUP BY r.id, r.room_number, rt.name;

-- Create stored procedures for common operations
DELIMITER //

CREATE PROCEDURE GetRoomAvailability(
    IN p_room_type_id INT,
    IN p_check_in_date DATE,
    IN p_check_out_date DATE
)
BEGIN
    SELECT 
        r.id,
        r.room_number,
        rt.name AS room_type,
        rt.base_price_ac,
        rt.base_price_non_ac
    FROM rooms r
    JOIN room_types rt ON r.room_type_id = rt.id
    WHERE r.room_type_id = p_room_type_id
    AND r.is_available = TRUE
    AND r.is_maintenance = FALSE
    AND r.id NOT IN (
        SELECT DISTINCT b.room_id 
        FROM bookings b 
        WHERE b.status IN ('confirmed', 'checked_in')
        AND (
            (b.check_in_date <= p_check_in_date AND b.check_out_date > p_check_in_date)
            OR (b.check_in_date < p_check_out_date AND b.check_out_date >= p_check_out_date)
            OR (b.check_in_date >= p_check_in_date AND b.check_out_date <= p_check_out_date)
        )
    );
END //

CREATE PROCEDURE CalculateBookingTotal(
    IN p_room_type_id INT,
    IN p_room_type ENUM('ac', 'non_ac'),
    IN p_check_in_date DATE,
    IN p_check_out_date DATE,
    IN p_adults INT,
    IN p_children INT,
    OUT p_total_amount DECIMAL(10, 2),
    OUT p_nights INT
)
BEGIN
    SET p_nights = DATEDIFF(p_check_out_date, p_check_in_date);
    
    SELECT 
        CASE 
            WHEN p_room_type = 'ac' THEN rt.base_price_ac
            ELSE rt.base_price_non_ac
        END * p_nights INTO p_total_amount
    FROM room_types rt
    WHERE rt.id = p_room_type_id;
    
    -- Add extra person charges if applicable
    IF p_adults > rt.max_adults THEN
        SET p_total_amount = p_total_amount + ((p_adults - rt.max_adults) * 1000 * p_nights);
    END IF;
    
    -- Add children charges
    IF p_children > 0 THEN
        SET p_total_amount = p_total_amount + (p_children * 500 * p_nights);
    END IF;
END //

DELIMITER ;

-- Create triggers for audit logging
DELIMITER //

CREATE TRIGGER bookings_audit_insert
AFTER INSERT ON bookings
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, record_id, action, new_values, user_id)
    VALUES ('bookings', NEW.id, 'INSERT', JSON_OBJECT(
        'booking_reference', NEW.booking_reference,
        'guest_id', NEW.guest_id,
        'room_id', NEW.room_id,
        'check_in_date', NEW.check_in_date,
        'check_out_date', NEW.check_out_date,
        'total_amount', NEW.total_amount,
        'status', NEW.status
    ), NEW.created_by);
END //

CREATE TRIGGER bookings_audit_update
AFTER UPDATE ON bookings
FOR EACH ROW
BEGIN
    INSERT INTO audit_log (table_name, record_id, action, old_values, new_values, user_id)
    VALUES ('bookings', NEW.id, 'UPDATE', JSON_OBJECT(
        'status', OLD.status,
        'total_amount', OLD.total_amount
    ), JSON_OBJECT(
        'status', NEW.status,
        'total_amount', NEW.total_amount
    ), NEW.created_by);
END //

DELIMITER ;
