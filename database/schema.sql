-- GrønnBank brukerstøtte.
-- App-brukeren er separat fra root med vilje: appen skal bare kunne lese og endre saker.

CREATE DATABASE IF NOT EXISTS brukerstotte
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'brukerstotte_app'@'localhost'
  IDENTIFIED BY 'admin123';

GRANT SELECT, INSERT, UPDATE ON brukerstotte.* TO 'brukerstotte_app'@'localhost';
FLUSH PRIVILEGES;

USE brukerstotte;

CREATE TABLE IF NOT EXISTS tickets (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  subject         VARCHAR(200) NOT NULL,
  description     TEXT NOT NULL,
  customer_name   VARCHAR(100) NOT NULL,
  customer_email  VARCHAR(150) NOT NULL,
  priority        ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  status          ENUM('Open', 'Closed') NOT NULL DEFAULT 'Open',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  closed_at       TIMESTAMP NULL DEFAULT NULL
);

