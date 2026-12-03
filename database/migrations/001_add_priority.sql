-- Legger til prioritet på saker som allerede finnes i databasen.
-- Eksisterende rader får Medium fra standardverdien.
-- App-brukeren kan ikke kjøre ALTER, så denne filen kjøres som MySQL-root på GB-P-WEB01.

USE brukerstotte;

ALTER TABLE tickets
  ADD COLUMN priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium'
  AFTER customer_email;
