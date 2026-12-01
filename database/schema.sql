-- GrønnBank brukerstøtte.
-- App-brukeren er separat fra root med vilje: appen skal bare kunne lese og endre saker.

CREATE DATABASE IF NOT EXISTS brukerstotte
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'brukerstotte_app'@'localhost'
  IDENTIFIED BY 'change_this_password';

GRANT SELECT, INSERT, UPDATE ON brukerstotte.* TO 'brukerstotte_app'@'localhost';
FLUSH PRIVILEGES;

USE brukerstotte;

CREATE TABLE IF NOT EXISTS tickets (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  subject         VARCHAR(200) NOT NULL,
  description     TEXT NOT NULL,
  customer_name   VARCHAR(100) NOT NULL,
  customer_email  VARCHAR(150) NOT NULL,
  priority        ENUM('Low', 'Normal', 'High') NOT NULL DEFAULT 'Normal',
  status          ENUM('Open', 'Pending', 'Escalated', 'Closed') NOT NULL DEFAULT 'Open',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  escalated_at    TIMESTAMP NULL DEFAULT NULL,
  closed_at       TIMESTAMP NULL DEFAULT NULL
);

-- Eksempeldata slik at lista ikke er tom under eksamen.
-- Kjør denne delen én gang. En ny kjøring legger inn de samme radene på nytt.
INSERT INTO tickets
  (subject, description, customer_name, customer_email, priority, status, escalated_at, closed_at)
VALUES
  (
    'Kan ikke logge inn i nettbanken',
    'Kunden får feilmelding når hen prøver å logge inn med BankID.',
    'Kari Nordmann',
    'kari@example.com',
    'Normal',
    'Open',
    NULL,
    NULL
  ),
  (
    'Kortet ble avvist i butikk',
    'Bankkortet ble avvist to ganger. Kunden ber om at vi sjekker sperren.',
    'Ola Nordmann',
    'ola@example.com',
    'High',
    'Pending',
    NULL,
    NULL
  ),
  (
    'Mistenkelig trekk på konto',
    'Kunden ser et trekk hen ikke kjenner igjen, og saken er sendt videre.',
    'Nora Berg',
    'nora@example.com',
    'High',
    'Escalated',
    NOW(),
    NULL
  ),
  (
    'Spørsmål om sparekonto',
    'Kunden lurte på renten. Svaret er gitt og saken er avsluttet.',
    'Per Hansen',
    'per@example.com',
    'Low',
    'Closed',
    NULL,
    NOW()
  ),
  (
    'Appen krasjer ved overføring',
    'Mobilappen lukker seg når kunden bekrefter en overføring.',
    'Lise Dahl',
    'lise@example.com',
    'Normal',
    'Open',
    NULL,
    NULL
  ),
  (
    'Adresseendring er ikke registrert',
    'Kunden sendte inn ny adresse for to dager siden, men den vises ikke.',
    'Erik Solberg',
    'erik@example.com',
    'Normal',
    'Pending',
    NULL,
    NULL
  );
