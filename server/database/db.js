import mysql from 'mysql2/promise'; // bruker mysql2/promise for å lage en pool av tilkoblinger
import { env } from '../config/env.js'; // bruker env.js for å hente miljøvariablene

// En pool gjenbruker tilkoblinger i stedet for å åpne en ny hver gang.
export const pool = mysql.createPool({ // lager en pool av tilkoblinger
  host: env.dbHost, // bruker miljøvariablene som er satt i .env filen
  port: env.dbPort, // bruker miljøvariablene som er satt i .env filen
  database: env.dbName, // bruker miljøvariablene som er satt i .env filen
  user: env.dbUser, // bruker miljøvariablene som er satt i .env filen
  password: env.dbPassword, // bruker miljøvariablene som er satt i .env filen
  // MySQL 8 bruker caching_sha2_password. mysql2 må hente serverens
  // offentlige nøkkel for å kryptere passordet. Tilkoblingen går bare til 127.0.0.1.
  allowPublicKeyRetrieval: true,
  connectionLimit: 10,
}); // lager en pool av tilkoblinger
