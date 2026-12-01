import { randomUUID } from 'node:crypto';
import { env } from '../config/env.js';

const sessions = new Set();
const cookieName = 'admin_session';

function readCookie(req) {
  const cookies = req.headers.cookie || '';
  const entry = cookies
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${cookieName}=`));

  return entry ? entry.slice(cookieName.length + 1) : '';
}

export function loginAdmin(req, res) {
  if (req.body?.password !== env.adminPassword) {
    res.status(401).json({ error: 'Feil admin-passord' });
    return;
  }

  const sessionId = randomUUID();
  sessions.add(sessionId);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${cookieName}=${sessionId}; HttpOnly; SameSite=Lax; Max-Age=28800${secure}`
  );
  res.json({ message: 'Innlogging godkjent' });
}

export function getAdminSession(req, res) {
  res.json({ loggedIn: sessions.has(readCookie(req)) });
}

export function requireAdmin(req, res, next) {
  if (!sessions.has(readCookie(req))) {
    res.status(401).json({ error: 'Admin-innlogging kreves' });
    return;
  }

  next();
}
