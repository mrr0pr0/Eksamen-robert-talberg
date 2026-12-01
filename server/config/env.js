import dotenv from 'dotenv';

dotenv.config();

const required = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'PORT'];

for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Mangler miljøvariabel: ${name}`);
  }
}

export const env = {
  dbHost: process.env.DB_HOST,
  dbPort: Number(process.env.DB_PORT),
  dbName: process.env.DB_NAME,
  dbUser: process.env.DB_USER,
  dbPassword: process.env.DB_PASSWORD,
  port: Number(process.env.PORT),
};
