import dotenv from 'dotenv';

dotenv.config();

const required = [
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'PORT',
  'ADMIN_PASSWORD',
];

for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Mangler miljøvariabel: ${name}`);
  }
}

const dbPort = Number(process.env.DB_PORT);
const port = Number(process.env.PORT);

if (!Number.isInteger(dbPort) || !Number.isInteger(port)) {
  throw new Error('DB_PORT og PORT må være hele tall');
}

export const env = {
  dbHost: process.env.DB_HOST,
  dbPort,
  dbName: process.env.DB_NAME,
  dbUser: process.env.DB_USER,
  dbPassword: process.env.DB_PASSWORD,
  adminPassword: process.env.ADMIN_PASSWORD,
  port,
};
