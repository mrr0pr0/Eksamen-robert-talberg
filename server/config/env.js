import dotenv from 'dotenv'; //brukes for å lese .env filen

dotenv.config();

const required = [
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'PORT',
]; // miljøvariabler som må være satt i .env filen

for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Mangler miljøvariabel: ${name}`);
  }
} // kaster en feil hvis en miljøvariabel ikke er satt

const dbPort = Number(process.env.DB_PORT); // konverterer DB_PORT til et tall
const port = Number(process.env.PORT); // konverterer PORT til et tall

if (!Number.isInteger(dbPort) || !Number.isInteger(port)) {
  throw new Error('DB_PORT og PORT må være hele tall');
} // kaster en feil hvis DB_PORT eller PORT ikke er et heltall

export const env = {
  dbHost: process.env.DB_HOST, // eksporter miljøvariablene som en konstant
  dbPort,
  dbName: process.env.DB_NAME,
  dbUser: process.env.DB_USER,
  dbPassword: process.env.DB_PASSWORD,
  port,
}; // eksporter miljøvariablene som en konstant
