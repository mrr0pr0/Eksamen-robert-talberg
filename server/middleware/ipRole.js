// Brukerrollen bestemmes av klientens IP-adresse, og kontrolleres bare i backend.
const ADMIN_SUBNET = '192.168.20.0/24';
const USER_SUBNET = '192.168.10.0/24';

// Finner klientens IP-adresse.
// Nginx sender klient-IP-en i X-Real-IP, og headeren kan bare stoles på
// når forbindelsen kommer fra Nginx på denne maskinen (127.0.0.1).
// Kommer requesten fra andre steder, er det socket-adressen som er klient-IP-en.
export function getClientIp(req) {
  const socket = String(req.socket.remoteAddress || '').replace(/^::ffff:/, '');

  if (socket === '127.0.0.1' || socket === '::1') {
    return String(req.headers['x-real-ip'] || '');
  }

  return socket;
}

// Enkel IPv4-sjekk: fire tallige octetter fra 0 til 255.
export function isValidIp(ip) {
  const parts = String(ip).split('.');

  return (
    parts.length === 4 &&
    parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255)
  );
}

// Begge subnettene er /24, så de tre første octettene bestemmer nettverket.
export function inSubnet(ip, subnet) {
  const network = subnet.split('/')[0];
  return ip.split('.').slice(0, 3).join('.') === network.split('.').slice(0, 3).join('.');
}

export function getRole(ip) {
  if (!isValidIp(ip)) {
    return null;
  }

  if (inSubnet(ip, ADMIN_SUBNET)) {
    return 'admin';
  }

  if (inSubnet(ip, USER_SUBNET)) {
    return 'user';
  }

  return null;
}

// Alle /api-ruter krever at klienten har en rolle (admin eller user).
export function requireKnownRole(req, res, next) {
  const role = getRole(getClientIp(req));

  if (!role) {
    res.status(403).json({ error: 'Du har ikke tilgang fra denne IP-adressen' });
    return;
  }

  req.role = role;
  next();
}

// Admin-rutene krever at klienten er i admin-subnettet.
export function requireAdminRole(req, res, next) {
  if (getRole(getClientIp(req)) !== 'admin') {
    res.status(403).json({ error: 'Admin-tilgang kreves' });
    return;
  }

  next();
}
