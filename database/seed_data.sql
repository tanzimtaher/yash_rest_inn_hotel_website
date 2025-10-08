-- Seed data for Yash Rest Inn Hotel Management System
-- This file contains sample data for testing and initial setup

USE yash_rest_inn;

-- Insert sample guests
INSERT INTO guests (first_name, last_name, email, phone, address, nationality, id_type, id_number, date_of_birth, special_requests, total_bookings, last_visit) VALUES
('John', 'Smith', 'john.smith@email.com', '+94 77 123 4567', '123 Main Street, Colombo, Sri Lanka', 'Sri Lankan', 'national_id', '123456789V', '1985-03-15', 'Ground floor room preferred', 3, '2024-01-15'),
('Sarah', 'Johnson', 'sarah.johnson@email.com', '+94 77 234 5678', '456 Oak Avenue, Kandy, Sri Lanka', 'American', 'passport', 'A12345678', '1990-07-22', 'Vegetarian meals', 1, '2024-01-16'),
('Mike', 'Wilson', 'mike.wilson@email.com', '+94 77 345 6789', '789 Pine Street, Negombo, Sri Lanka', 'British', 'passport', 'B98765432', '1988-11-08', 'Late check-in after 10 PM', 2, '2024-01-17'),
('Emma', 'Davis', 'emma.davis@email.com', '+94 77 456 7890', '789 Beach Road, Galle, Sri Lanka', 'Australian', 'passport', 'C45678901', '1992-05-12', 'Room with sea view', 1, '2024-01-18'),
('David', 'Brown', 'david.brown@email.com', '+94 77 567 8901', '321 Hill Street, Nuwara Eliya, Sri Lanka', 'Canadian', 'passport', 'D78901234', '1987-09-30', 'Quiet room away from street', 2, '2024-01-19');

-- Insert sample bookings
INSERT INTO bookings (booking_reference, guest_id, room_id, check_in_date, check_out_date, adults, children, room_type, total_nights, room_rate, total_amount, status, booking_source, special_requests, created_by) VALUES
('BK001', 1, 1, '2024-01-15', '2024-01-17', 1, 0, 'ac', 2, 4500.00, 9000.00, 'confirmed', 'website', 'Ground floor room preferred', 1),
('BK002', 2, 6, '2024-01-16', '2024-01-18', 2, 0, 'ac', 2, 6000.00, 12000.00, 'pending', 'phone', 'Vegetarian meals', 1),
('BK003', 3, 7, '2024-01-17', '2024-01-19', 2, 1, 'non_ac', 2, 5500.00, 11000.00, 'checked_in', 'walk_in', 'Late check-in after 10 PM', 1),
('BK004', 4, 8, '2024-01-18', '2024-01-20', 2, 0, 'ac', 2, 6000.00, 12000.00, 'confirmed', 'website', 'Room with sea view', 1),
('BK005', 5, 9, '2024-01-19', '2024-01-21', 3, 0, 'ac', 2, 6500.00, 13000.00, 'pending', 'agent', 'Quiet room away from street', 1);

-- Insert sample payments
INSERT INTO payments (booking_id, amount, payment_method, payment_gateway, transaction_id, payment_status, payment_date, notes) VALUES
(1, 9000.00, 'credit_card', 'PayHere', 'PH_TXN_001', 'completed', '2024-01-14 10:30:00', 'Full payment received'),
(2, 6000.00, 'bank_transfer', 'Commercial Bank', 'CB_TXN_002', 'completed', '2024-01-15 14:20:00', 'Partial payment - 50% advance'),
(3, 11000.00, 'cash', NULL, NULL, 'completed', '2024-01-17 11:00:00', 'Cash payment on check-in'),
(4, 12000.00, 'mobile_wallet', 'FriMi', 'FM_TXN_004', 'completed', '2024-01-17 16:45:00', 'Full payment via FriMi'),
(5, 6500.00, 'credit_card', 'PayHere', 'PH_TXN_005', 'pending', NULL, 'Payment processing');

-- Insert room availability data for the next 30 days
INSERT INTO room_availability (room_id, date, is_available, booking_id, reason)
SELECT 
    r.id,
    DATE_ADD(CURDATE(), INTERVAL d.day_offset DAY) as date,
    CASE 
        WHEN b.id IS NOT NULL THEN FALSE
        ELSE TRUE
    END as is_available,
    b.id as booking_id,
    CASE 
        WHEN b.id IS NOT NULL THEN 'Booked'
        ELSE NULL
    END as reason
FROM rooms r
CROSS JOIN (
    SELECT 0 as day_offset UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION 
    SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10 UNION
    SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14 UNION SELECT 15 UNION 
    SELECT 16 UNION SELECT 17 UNION SELECT 18 UNION SELECT 19 UNION SELECT 20 UNION
    SELECT 21 UNION SELECT 22 UNION SELECT 23 UNION SELECT 24 UNION SELECT 25 UNION
    SELECT 26 UNION SELECT 27 UNION SELECT 28 UNION SELECT 29 UNION SELECT 30
) d
LEFT JOIN bookings b ON r.id = b.room_id 
    AND DATE_ADD(CURDATE(), INTERVAL d.day_offset DAY) >= b.check_in_date 
    AND DATE_ADD(CURDATE(), INTERVAL d.day_offset DAY) < b.check_out_date
    AND b.status IN ('confirmed', 'checked_in')
WHERE DATE_ADD(CURDATE(), INTERVAL d.day_offset DAY) >= CURDATE()
AND DATE_ADD(CURDATE(), INTERVAL d.day_offset DAY) <= DATE_ADD(CURDATE(), INTERVAL 30 DAY);

-- Insert pricing rules
INSERT INTO pricing_rules (room_type_id, rule_type, name, description, start_date, end_date, day_of_week, price_multiplier, is_active) VALUES
(1, 'weekend', 'Weekend Premium - Single', 'Weekend pricing for single rooms', NULL, NULL, 'friday', 1.20, TRUE),
(1, 'weekend', 'Weekend Premium - Single', 'Weekend pricing for single rooms', NULL, NULL, 'saturday', 1.20, TRUE),
(2, 'weekend', 'Weekend Premium - Double', 'Weekend pricing for double rooms', NULL, NULL, 'friday', 1.25, TRUE),
(2, 'weekend', 'Weekend Premium - Double', 'Weekend pricing for double rooms', NULL, NULL, 'saturday', 1.25, TRUE),
(3, 'weekend', 'Weekend Premium - Triple', 'Weekend pricing for triple rooms', NULL, NULL, 'friday', 1.30, TRUE),
(3, 'weekend', 'Weekend Premium - Triple', 'Weekend pricing for triple rooms', NULL, NULL, 'saturday', 1.30, TRUE),
(1, 'seasonal', 'Peak Season - Single', 'Peak season pricing for single rooms', '2024-12-01', '2024-12-31', NULL, 1.50, TRUE),
(2, 'seasonal', 'Peak Season - Double', 'Peak season pricing for double rooms', '2024-12-01', '2024-12-31', NULL, 1.50, TRUE),
(3, 'seasonal', 'Peak Season - Triple', 'Peak season pricing for triple rooms', '2024-12-01', '2024-12-31', NULL, 1.50, TRUE),
(1, 'promotion', 'Early Bird - Single', 'Early bird discount for single rooms', '2024-02-01', '2024-02-29', NULL, 0.85, TRUE),
(2, 'promotion', 'Early Bird - Double', 'Early bird discount for double rooms', '2024-02-01', '2024-02-29', NULL, 0.85, TRUE),
(3, 'promotion', 'Early Bird - Triple', 'Early bird discount for triple rooms', '2024-02-01', '2024-02-29', NULL, 0.85, TRUE);

-- Insert additional content
INSERT INTO content (content_type, section, title, content, created_by) VALUES
('facilities', 'restaurant', 'Restaurant Information', 'Our on-site restaurant serves affordable breakfast, lunch, and dinner with both local and international cuisine.', 1),
('facilities', 'amenities', 'Hotel Amenities', 'Free WiFi, 24/7 Reception, Airport transfers, Laundry service, Room service, Luggage storage', 1),
('contact', 'address', 'Contact Address', '270, Lewis Pl, Negombo 11410, Sri Lanka', 1),
('contact', 'phone', 'Contact Phone', '+94 70 154 4362, +94 31 212 1223', 1),
('contact', 'email', 'Contact Email', 'yashrestinn@gmail.com', 1),
('contact', 'website', 'Website', 'www.yashrestinn.com', 1),
('about', 'mission', 'Mission Statement', 'To provide comfortable, affordable accommodation with exceptional service in the heart of Negombo.', 1),
('about', 'vision', 'Vision Statement', 'To be the preferred choice for travelers seeking quality accommodation in Negombo.', 1);

-- Insert sample media
INSERT INTO media (filename, original_name, file_path, file_type, file_size, alt_text, caption, content_id, is_featured, sort_order) VALUES
('hero-beach.jpg', 'hero-beach.jpg', 'assets/images/hero-beach.jpg', 'image/jpeg', 2048000, 'Negombo Beach View', 'Beautiful beach view from our hotel', 1, TRUE, 1),
('single-room-main.jpg', 'single-room-main.jpg', 'assets/images/single-room-main.jpg', 'image/jpeg', 1536000, 'Single Room', 'Comfortable single room with modern amenities', 2, TRUE, 1),
('luxury-double-main.jpg', 'luxury-double-main.jpg', 'assets/images/luxury-double-main.jpg', 'image/jpeg', 1792000, 'Luxury Double Room', 'Spacious luxury double room', 2, TRUE, 2),
('deluxe-triple-main.jpg', 'deluxe-triple-main.jpg', 'assets/images/deluxe-triple-main.jpg', 'image/jpeg', 1920000, 'Deluxe Triple Room', 'Perfect for families or groups', 2, TRUE, 3),
('restaurant-interior.jpg', 'restaurant-interior.jpg', 'assets/images/restaurant-interior.jpg', 'image/jpeg', 1280000, 'Restaurant Interior', 'Our on-site restaurant', 3, TRUE, 1),
('hotel-exterior.jpg', 'hotel-exterior.jpg', 'assets/images/hotel-exterior.jpg', 'image/jpeg', 2560000, 'Hotel Exterior', 'Yash Rest Inn building exterior', 4, TRUE, 1);

-- Update guest statistics
UPDATE guests g SET 
    total_bookings = (
        SELECT COUNT(*) 
        FROM bookings b 
        WHERE b.guest_id = g.id
    ),
    last_visit = (
        SELECT MAX(b.check_in_date) 
        FROM bookings b 
        WHERE b.guest_id = g.id 
        AND b.status IN ('confirmed', 'checked_in', 'checked_out')
    );

-- Insert additional settings
INSERT INTO settings (setting_key, setting_value, setting_type, description) VALUES
('booking_confirmation_email', 'true', 'boolean', 'Send booking confirmation emails'),
('payment_gateway', 'PayHere', 'text', 'Primary payment gateway'),
('backup_payment_gateway', 'Ipay', 'text', 'Backup payment gateway'),
('email_smtp_host', 'smtp.gmail.com', 'text', 'SMTP server for emails'),
('email_smtp_port', '587', 'number', 'SMTP port'),
('email_smtp_username', 'yashrestinn@gmail.com', 'text', 'SMTP username'),
('email_smtp_password', 'encrypted_password', 'text', 'SMTP password'),
('sms_provider', 'Dialog', 'text', 'SMS service provider'),
('sms_api_key', 'encrypted_api_key', 'text', 'SMS API key'),
('max_advance_booking_days', '90', 'number', 'Maximum days for advance booking'),
('min_booking_days', '1', 'number', 'Minimum booking duration in days'),
('cancellation_policy_hours', '24', 'number', 'Cancellation notice in hours'),
('refund_policy_percentage', '50', 'number', 'Refund percentage for cancellations'),
('breakfast_included', 'true', 'boolean', 'Breakfast included in room rate'),
('wifi_password', 'YashRest2024', 'text', 'WiFi password for guests'),
('check_in_instructions', 'Please bring valid ID and arrive after 2:00 PM', 'text', 'Check-in instructions'),
('check_out_instructions', 'Please vacate room by 11:00 AM and return keys to reception', 'text', 'Check-out instructions');

-- Create sample reports data
INSERT INTO audit_log (table_name, record_id, action, new_values, user_id, ip_address, user_agent) VALUES
('bookings', 1, 'INSERT', JSON_OBJECT('booking_reference', 'BK001', 'guest_id', 1, 'room_id', 1), 1, '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
('bookings', 2, 'INSERT', JSON_OBJECT('booking_reference', 'BK002', 'guest_id', 2, 'room_id', 6), 1, '192.168.1.101', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'),
('bookings', 3, 'INSERT', JSON_OBJECT('booking_reference', 'BK003', 'guest_id', 3, 'room_id', 7), 1, '192.168.1.102', 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'),
('bookings', 1, 'UPDATE', JSON_OBJECT('status', 'pending'), JSON_OBJECT('status', 'confirmed'), 1, '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
('bookings', 3, 'UPDATE', JSON_OBJECT('status', 'confirmed'), JSON_OBJECT('status', 'checked_in'), 1, '192.168.1.102', 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15');

-- Insert sample content for different sections
INSERT INTO content (content_type, section, title, content, created_by) VALUES
('rooms', 'single_room_description', 'Single Room Description', 'Comfortable single room with modern amenities, perfect for solo travelers. Features a single bed with luxury bedding, modern furniture, and all essential amenities for a comfortable stay.', 1),
('rooms', 'double_room_description', 'Luxury Double Room Description', 'Spacious luxury double room with modern amenities, perfect for couples. Features a comfortable double bed with luxury bedding, modern furniture, and all essential amenities for a comfortable stay.', 1),
('rooms', 'triple_room_description', 'Deluxe Triple Room Description', 'Spacious deluxe triple room perfect for families or groups of three. Features a double bed and single bed, modern furniture, and all essential amenities for a comfortable stay.', 1),
('facilities', 'breakfast_menu', 'Breakfast Menu', 'Menu-01 (LKR 1,300): Toast bread with butter and jam, fry or scramble eggs, lightly crisp salami, grilled sausage\nMenu-02 (LKR 1,500): Includes everything from Menu-01 plus cheese and fresh juice\nMenu-03 (LKR 1,700): Includes everything from Menu-02 plus tea or coffee', 1),
('facilities', 'special_offers', 'Special Offers', 'Couple Day Out Package: 7,300 LKR (includes welcome drinks, lunch set menu, A/C Double Deluxe Room, evening snacks)\nDay Use Package: 6,000 LKR\nRoom Only Option: 5,500 LKR', 1),
('gallery', 'room_photos', 'Room Photos', 'High-quality photos of all room types, hotel exterior, restaurant, and nearby attractions', 1),
('gallery', 'facility_photos', 'Facility Photos', 'Photos of hotel facilities including restaurant, reception, common areas, and amenities', 1);

-- Update room availability for maintenance
UPDATE rooms SET is_maintenance = TRUE, notes = 'Scheduled maintenance - AC repair' WHERE room_number = 'S105';
UPDATE room_availability SET is_available = FALSE, reason = 'Maintenance' WHERE room_id = 5 AND date >= CURDATE() AND date <= DATE_ADD(CURDATE(), INTERVAL 3 DAY);

-- Insert sample group bookings
INSERT INTO bookings (booking_reference, guest_id, room_id, check_in_date, check_out_date, adults, children, room_type, total_nights, room_rate, total_amount, status, booking_source, special_requests, created_by) VALUES
('BK006', 1, 2, '2024-02-01', '2024-02-03', 1, 0, 'non_ac', 2, 4000.00, 8000.00, 'confirmed', 'agent', 'Group booking - 5 rooms', 1),
('BK007', 2, 3, '2024-02-01', '2024-02-03', 1, 0, 'non_ac', 2, 4000.00, 8000.00, 'confirmed', 'agent', 'Group booking - 5 rooms', 1),
('BK008', 3, 4, '2024-02-01', '2024-02-03', 1, 0, 'non_ac', 2, 4000.00, 8000.00, 'confirmed', 'agent', 'Group booking - 5 rooms', 1);

-- Insert corresponding payments for group bookings
INSERT INTO payments (booking_id, amount, payment_method, payment_gateway, transaction_id, payment_status, payment_date, notes) VALUES
(6, 8000.00, 'bank_transfer', 'Commercial Bank', 'CB_GROUP_001', 'completed', '2024-01-20 09:00:00', 'Group booking payment'),
(7, 8000.00, 'bank_transfer', 'Commercial Bank', 'CB_GROUP_002', 'completed', '2024-01-20 09:00:00', 'Group booking payment'),
(8, 8000.00, 'bank_transfer', 'Commercial Bank', 'CB_GROUP_003', 'completed', '2024-01-20 09:00:00', 'Group booking payment');
