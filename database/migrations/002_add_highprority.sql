USE brukerstotte;

ALTER TABLE tickets
  ALTER COLUMN priority ENUM('Low', 'Medium', 'High', 'TOP') NOT NULL DEFAULT 'Medium'
  AFTER customer_email;