// Brukerrollen bestemmes av klientens IP-adresse, og kontrolleres bare i backend.
const ADMIN_SUBNET = '192.168.20.0/24'; // admin-subnettet
const USER_SUBNET = '192.168.10.0/24'; // user-subnettet

// Finner klientens IP-adresse.
// Nginx sender klient-IP-en i X-Real-IP, og headeren kan bare stoles på
// når forbindelsen kommer fra Nginx på denne maskinen (127.0.0.1).
// Kommer requesten fra andre steder, er det socket-adressen som er klient-IP-en.
export function getClientIp(req) {
  const socket = String(req.socket.remoteAddress || '').replace(/^::ffff:/, ''); // får klientens IP-adresse

  if (socket === '127.0.0.1' || socket === '::1') {
    return String(req.headers['x-real-ip'] || ''); // returnerer klientens IP-adresse hvis den er localhost
  }

  return socket; // returnerer klientens IP-adresse hvis den ikke er localhost
}

// Enkel IPv4-sjekk: fire tallige octetter fra 0 til 255.
export function isValidIp(ip) {
  const parts = String(ip).split('.'); // deler IP-adressen inn i fire deler

  return (
    parts.length === 4 &&
    parts.every((part) => /^\d{1,3}$/.test(part) && Number(part) <= 255) // sjekker om IP-adressen er gyldig
  );
}

// Begge subnettene er /24, så de tre første octettene bestemmer nettverket.
export function inSubnet(ip, subnet) { // sjekker om IP-adressen er i subnettet
  const network = subnet.split('/')[0]; // får nettverksdelen av subnettet
  return ip.split('.').slice(0, 3).join('.') === network.split('.').slice(0, 3).join('.');
} // sjekker om IP-adressen er i subnettet

export function getRole(ip) { // får klientens rolle
  if (!isValidIp(ip)) {
    return null; // returnerer null hvis IP-adressen ikke er gyldig
  }

  if (inSubnet(ip, ADMIN_SUBNET)) {
    return 'admin'; // returnerer admin hvis IP-adressen er i admin-subnettet
  }

  if (inSubnet(ip, USER_SUBNET)) {
    return 'user'; // returnerer user hvis IP-adressen er i user-subnettet
  }

  return null; // returnerer null hvis IP-adressen ikke er i noe subnett
}

// Alle /api-ruter krever at klienten har en rolle (admin eller user).
export function requireKnownRole(req, res, next) { // krever at klienten har en rolle
  const role = getRole(getClientIp(req));

  if (!role) {
    res.status(403).json({ error: 'Du har ikke tilgang fra denne IP-adressen' }); // returnerer en feilmelding hvis klienten ikke har en rolle
    return;
  }

  req.role = role; // setter klientens rolle i requesten
  next();
} // krever at klienten har en rolle

// Admin-rutene krever at klienten er i admin-subnettet.
export function requireAdminRole(req, res, next) { // krever at klienten er i admin-subnettet
  if (getRole(getClientIp(req)) !== 'admin') {
    res.status(403).json({ error: 'Admin-tilgang kreves' }); // returnerer en feilmelding hvis klienten ikke er i admin-subnettet
    return;
  }

  next(); // fortsetter til neste middleware
} // krever at klienten er i admin-subnettet
