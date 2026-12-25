USE LumiQ;
GO

/* =========================================================
   1. STOPS - Duraklar
   ========================================================= */

INSERT INTO STOPS (stop_name, latitude, longitude, campus_zone) VALUES
(N'Şile Kampüs',          41.17002, 29.61201, N'campus'),
(N'Çekmeköy Metrogarden', 41.03673, 29.18331, N'city_center'),
(N'Kadıköy',              40.99123, 29.02321, N'city_center'),
(N'Maslak',               41.10731, 29.02131, N'city_center'),
(N'Pendik',               40.88301, 29.23171, N'city_center');
GO


/* =========================================================
   2. ROUTES - Güzergahlar
   ========================================================= */

INSERT INTO ROUTES (route_name, start_stop_id, end_stop_id, estimated_duration_min) VALUES
(N'Çekmeköy → Şile Kampüs', 2, 1, 45),
(N'Kadıköy → Şile Kampüs',  3, 1, 45),
(N'Maslak → Şile Kampüs',   4, 1, 70),
(N'Pendik → Şile Kampüs',   5, 1, 70),
(N'Şile Kampüs → Çekmeköy', 1, 2, 45),
(N'Şile Kampüs → Kadıköy',  1, 3, 45),
(N'Şile Kampüs → Maslak',   1, 4, 70),
(N'Şile Kampüs → Pendik',   1, 5, 50);
GO


/* =========================================================
   3. SHUTTLES - Servis araçları
   ========================================================= */

INSERT INTO SHUTTLES (shuttle_name, plate_number, capacity, is_paid, status, route_id) VALUES
(N'Çekmeköy Shuttle 1', N'34 LMQ 001', 40, 0, N'active', 1),
(N'Kadıköy Shuttle 1',  N'34 LMQ 002', 40, 0, N'active', 2),
(N'Maslak Shuttle 1',   N'34 LMQ 003', 40, 0, N'active', 3),
(N'Pendik Shuttle 1',   N'34 LMQ 004', 40, 0, N'active', 4),
(N'Campus Shuttle 1',   N'34 LMQ 005', 45, 0, N'active', 5),
(N'Campus Shuttle 2',   N'34 LMQ 006', 45, 0, N'active', 6),
(N'Campus Shuttle 3',   N'34 LMQ 007', 45, 0, N'active', 7),
(N'Campus Shuttle 4',   N'34 LMQ 008', 45, 0, N'active', 8),
(N'Extra Shuttle 1',    N'34 LMQ 009', 40, 1, N'active', 1),
(N'Extra Shuttle 2',    N'34 LMQ 010', 40, 1, N'active', 2),
(N'Extra Shuttle 3',    N'34 LMQ 011', 40, 1, N'active', 3),
(N'Extra Shuttle 4',    N'34 LMQ 012', 40, 1, N'active', 4),
(N'Backup Shuttle 1',   N'34 LMQ 013', 45, 0, N'maintenance', 5),
(N'Backup Shuttle 2',   N'34 LMQ 014', 45, 0, N'active', 6);
GO


/* =========================================================
   4. CAMERAS - Sadece Şile Kampüs durağında
   ========================================================= */

INSERT INTO CAMERAS (location, stop_id, camera_type, model, status) VALUES
(N'Şile Kampüs Shuttle Stop - Camera 1', 1, N'IP Camera', N'Outdoor HD Camera', N'active'),
(N'Şile Kampüs Shuttle Stop - Camera 2', 1, N'IP Camera', N'Outdoor HD Camera', N'active');
GO


/* =========================================================
   5. SENSORS - Sadece Şile Kampüs durağında
   ========================================================= */

INSERT INTO SENSORS (sensor_type, stop_id, status) VALUES
(N'IR Counter Entrance', 1, N'active'),
(N'IR Counter Exit',    1, N'active');
GO


/* =========================================================
   6. USERS - Demo kullanıcılar
   ========================================================= */

INSERT INTO USERS 
(student_number, full_name, email, role, password_hash, phone_number, email_verified, phone_verified) 
VALUES
(N'000000001', N'Ahmet Yılmaz',   N'ahmet@example.com',   N'student', N'demo-password', NULL, 1, 0),
(N'000000002', N'Zeynep Kaya',    N'zeynep@example.com',  N'student', N'demo-password', NULL, 1, 0),
(N'000000003', N'Mert Demir',     N'mert@example.com',    N'student', N'demo-password', NULL, 1, 0),
(N'000000004', N'Elif Aydın',     N'elif@example.com',    N'student', N'demo-password', NULL, 1, 0),
(N'000000005', N'Can Arslan',     N'can@example.com',     N'student', N'demo-password', NULL, 1, 0),
(N'000000006', N'Deniz Şahin',    N'deniz@example.com',   N'student', N'demo-password', NULL, 1, 0),
(N'000000007', N'Selin Koç',      N'selin@example.com',   N'student', N'demo-password', NULL, 1, 0),
(NULL,         N'LumiQ Admin',    N'admin@example.com',       N'admin',   N'admin-password', NULL, 1, 1);
GO


/* =========================================================
   7. SCHEDULES - Servis saatleri
   ========================================================= */

INSERT INTO SCHEDULES (shuttle_id, route_id, departure_time, days_active, is_active) VALUES
(1, 1, CAST('07:00' AS TIME), N'Mon-Fri', 1),
(1, 1, CAST('07:10' AS TIME), N'Mon-Fri', 1),
(1, 1, CAST('07:15' AS TIME), N'Mon-Fri', 1),
(1, 1, CAST('07:20' AS TIME), N'Mon-Fri', 1),
(1, 1, CAST('07:30' AS TIME), N'Mon-Fri', 1),
(1, 1, CAST('09:30' AS TIME), N'Mon-Fri', 1),
(1, 1, CAST('12:30' AS TIME), N'Mon-Fri', 1),
(1, 1, CAST('17:00' AS TIME), N'Mon-Fri', 1),

(2, 2, CAST('07:00' AS TIME), N'Mon-Fri', 1),
(2, 2, CAST('15:30' AS TIME), N'Mon-Fri', 1),
(2, 2, CAST('19:30' AS TIME), N'Mon-Fri', 1),
(2, 2, CAST('21:30' AS TIME), N'Mon-Fri', 1),

(3, 3, CAST('07:00' AS TIME), N'Mon-Fri', 1),
(3, 3, CAST('17:45' AS TIME), N'Mon-Fri', 1),

(4, 4, CAST('07:00' AS TIME), N'Mon-Fri', 1),
(4, 4, CAST('17:45' AS TIME), N'Mon-Fri', 1),

(5, 5, CAST('08:00' AS TIME), N'Mon-Fri', 1),
(5, 5, CAST('12:00' AS TIME), N'Mon-Fri', 1),
(5, 5, CAST('18:00' AS TIME), N'Mon-Fri', 1);
GO


/* =========================================================
   8. CAMERA_DATA - Demo kamera verileri
   ========================================================= */

INSERT INTO CAMERA_DATA 
(camera_id, shuttle_id, plate_detected, detected_count, density_level) 
VALUES
(1, 1, N'34 LMQ 001', 14, 0.35),
(2, 1, N'34 LMQ 001', 16, 0.40);
GO


/* =========================================================
   9. SENSOR_DATA - Demo sensör verileri
   ========================================================= */

INSERT INTO SENSOR_DATA 
(sensor_id, queue_count, dwell_time_sec, confidence) 
VALUES
(1, 17, 120, 0.92),
(2, 15, 110, 0.88);
GO


/* =========================================================
   10. LIVE_STATUS - Canlı durum
   ========================================================= */

INSERT INTO LIVE_STATUS 
(shuttle_id, queue_count, available_seats, density_state) 
VALUES
(1, 16, 24, N'medium'),
(2, 10, 30, N'low'),
(3, 28, 12, N'medium'),
(4, 36, 4,  N'high');
GO


/* =========================================================
   11. HISTORICAL_DATA - Geçmiş veri
   ========================================================= */

INSERT INTO HISTORICAL_DATA 
(shuttle_id, stop_id, route_id, avg_queue, peak_hour, time_slot, day_type) 
VALUES
(1, 1, 1, 18.5, N'07:30', N'07:00-08:00', N'weekday'),
(2, 1, 2, 22.0, N'15:30', N'15:00-16:00', N'weekday'),
(3, 1, 3, 15.0, N'17:45', N'17:00-18:00', N'weekday'),
(4, 1, 4, 20.0, N'17:45', N'17:00-18:00', N'weekday');
GO


/* =========================================================
   12. USER_FEEDBACK - Kullanıcı sıra bildirimleri
   ========================================================= */

INSERT INTO USER_FEEDBACK 
(user_id, shuttle_id, stop_id, reported_count, comment, verified) 
VALUES
(1, 1, 1, 18, N'Sıra biraz yoğun görünüyor.', 0),
(2, 1, 1, 15, N'Kamera tahmini doğru gibi.', 0),
(3, 2, 1, 22, N'Servis bekleyen kişi sayısı arttı.', 0),
(4, 3, 1, 14, N'Durak şu an sakin.', 0);
GO


/* =========================================================
   13. USER_RATINGS - Puanlamalar
   ========================================================= */

INSERT INTO USER_RATINGS 
(user_id, shuttle_id, score, comment, submitted_at) 
VALUES
(1, 1,  5, N'Virajlara fazla hızlı girdik.',          '2026-05-08 04:40:07.800'),
(2, 2,  4, N'Servis çok boştu.',                      '2026-05-08 04:40:07.800'),
(3, 9,  3, N'Sürücü hızlı sürüyordu.',                '2026-05-08 04:40:07.800'),
(4, 14, 5, N'Konforlu ve temizdi, teşekkürler.',      '2026-05-08 04:40:07.800'),
(5, 5,  4, N'Klima içeri çok sıcak yaptı, yanıyorduk.', '2026-05-08 04:40:07.800'),
(6, 6,  2, N'Servis 15 dakika geç kaldı.',            '2026-05-08 04:40:07.800'),
(7, 10, 5, N'Yol boyu uyudum.',                       '2026-05-08 04:40:07.800');
GO


/* =========================================================
   14. NOTIFICATIONS - Demo bildirimler
   ========================================================= */

INSERT INTO NOTIFICATIONS 
(user_id, shuttle_id, message) 
VALUES
(1, 1, N'High queue density detected for Çekmeköy Shuttle.'),
(2, 2, N'Kadıköy shuttle is expected to arrive soon.'),
(NULL, 1, N'LumiQ system is running normally.');
GO


/* =========================================================
   15. ERRORS - Demo sistem hataları
   ========================================================= */

INSERT INTO ERRORS 
(source, message, severity) 
VALUES
(N'camera', N'Camera 1 temporarily lost connection.', N'warning'),
(N'sensor', N'Sensor data confidence dropped below expected level.', N'warning');
GO

