import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

// En pool gjenbruker tilkoblinger i stedet for å åpne en ny hver gang.
export const pool = mysql.createPool({
  host: env.dbHost,
  port: env.dbPort,
  database: env.dbName,
  user: env.dbUser,
  password: env.dbPassword,
  connectionLimit: 10,
});
