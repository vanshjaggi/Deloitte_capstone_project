CREATE DATABASE IF NOT EXISTS eventzen
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE eventzen;

CREATE TABLE IF NOT EXISTS `user` (
  id BIGINT NOT NULL AUTO_INCREMENT,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'USER',
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_email (email),
  KEY idx_user_role (role)
);

CREATE TABLE IF NOT EXISTS `event` (
  id BIGINT NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  date VARCHAR(20) NOT NULL,
  capacity INT NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  image_link VARCHAR(255) DEFAULT NULL,
  active BIT(1) NOT NULL DEFAULT b'1',
  created_by_email VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_event_date (date),
  KEY idx_event_location (location),
  KEY idx_event_active (active),
  KEY idx_event_owner (created_by_email)
);

CREATE TABLE IF NOT EXISTS attendee (
  id BIGINT NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  event_id BIGINT DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_attendee_event_email (event_id, email),
  KEY idx_attendee_email (email),
  KEY idx_attendee_event (event_id),
  CONSTRAINT fk_attendee_event FOREIGN KEY (event_id) REFERENCES `event` (id) ON DELETE CASCADE
);

INSERT INTO `event` (name, location, date, capacity, description, image_link, active, created_by_email)
SELECT
  'Campus Mixer',
  'Main Hall',
  '2026-05-10',
  150,
  'Open networking session for students and organizers.',
  '/event_image.svg',
  b'1',
  'admin@eventzen.com'
WHERE NOT EXISTS (
  SELECT 1
  FROM `event`
  WHERE name = 'Campus Mixer' AND date = '2026-05-10'
);

INSERT INTO `event` (name, location, date, capacity, description, image_link, active, created_by_email)
SELECT
  'Startup Saturday',
  'Innovation Lab',
  '2026-05-18',
  90,
  'Founder talks, product demos, and networking.',
  '/event_image.svg',
  b'1',
  'admin@eventzen.com'
WHERE NOT EXISTS (
  SELECT 1
  FROM `event`
  WHERE name = 'Startup Saturday' AND date = '2026-05-18'
);

INSERT INTO `event` (name, location, date, capacity, description, image_link, active, created_by_email)
SELECT
  'Design Review Night',
  'Studio 2',
  '2026-06-02',
  60,
  'Small-group feedback session for portfolio and product work.',
  '/event_image.svg',
  b'1',
  'admin@eventzen.com'
WHERE NOT EXISTS (
  SELECT 1
  FROM `event`
  WHERE name = 'Design Review Night' AND date = '2026-06-02'
);

INSERT INTO attendee (name, email, event_id)
SELECT
  'Demo User',
  'user@eventzen.com',
  e.id
FROM `event` e
WHERE e.name = 'Campus Mixer'
  AND e.date = '2026-05-10'
  AND NOT EXISTS (
    SELECT 1
    FROM attendee a
    WHERE a.email = 'user@eventzen.com'
      AND a.event_id = e.id
  );

SELECT COUNT(*) AS total_users FROM `user`;
SELECT COUNT(*) AS total_events FROM `event`;
SELECT COUNT(*) AS total_attendees FROM attendee;
