# Prompt for neste chat: IP-basert brukerrolle

Les først disse filene før du gjør endringer:

- `HANDOFF.md`
- `README.md`
- `layout.md`
- `package.json`
- `src/`
- `server/`
- `nginx/brukerstotte.conf`
- `database/schema.sql`

## Oppgave

Endre brukerstøttesystemet slik at brukerrollen bestemmes av klientens IP-adresse i backend.

Reglene skal være:

- `192.168.20.0/24` får rollen `admin`.
- `192.168.10.0/24` får rollen `user`.
- IP-adresser som ikke tilhører disse subnettene får ikke tilgang og skal få HTTP 403.

## Tilgang

`admin` skal kunne bruke alle funksjoner i systemet.

`user` skal kunne bruke vanlige supportsaker, for eksempel:

- se brukergrensesnittet for å registrere sak
- opprette en ny supportsak

`user` skal ikke kunne:

- se hele admin-sakslisten
- redigere eller avslutte andre saker
- bruke brukeradministrasjon dersom dette finnes eller blir lagt til senere

Det finnes ikke nødvendigvis en egen brukeradministrasjon i prosjektet nå. Ikke lag en slik funksjon uten at det er nødvendig for oppgaven.

## Viktige krav

- Rollen skal bestemmes i backend, ikke bare skjules i frontend.
- Backend skal kontrollere rollen på API-rutene.
- Ukjent eller manglende IP-adresse skal avslås med HTTP 403.
- Ikke stol blindt på en IP-adresse som brukeren sender selv i et vanlig request-felt.
- Bruk Nginx som inngang til systemet.
- Nginx skal sende klientens IP videre til backend med en egnet proxy-header.
- Backend kjører lokalt på port 3000.
- Behold eksisterende database, tabeller og data.
- Ikke slett eller opprett databasen på nytt.
- Ikke legg til nye biblioteker med mindre det er helt nødvendig.
- Hold løsningen enkel, tydelig og eksamensvennlig.

## Viktig om testing

Du kan ikke teste løsningen fra faktiske `192.168.10.0/24`- og `192.168.20.0/24`-subnett i denne arbeidsøkten.

Derfor skal du:

1. Teste alt som kan testes lokalt.
2. Kontrollere at Nginx-konfigurasjonen er syntaktisk riktig.
3. Teste backend med en tydelig, kontrollert testmetode dersom det kan gjøres uten å svekke sikkerheten.
4. Ikke påstå at subnett-tilgangen er fullstendig verifisert.
5. Dokumentere nøyaktig hva som ikke kunne testes.
6. Gi meg kommandoer jeg kan kjøre på Ubuntu-serveren fra begge subnettene.

## Arbeidsmåte

Før du endrer noe skal du:

1. Vise hvilke filer du vil endre.
2. Forklare dataflyten fra Nginx til Express og videre til API-rutene.
3. Forklare hvordan backend finner klientens virkelige IP-adresse.
4. Forklare hvordan IP-adressen blir kontrollert mot subnettene.
5. Forklare hvilke API-ruter som blir åpne for `user`, og hvilke som krever `admin`.
6. Vente på godkjenning før du gjør endringer.

Når endringene er godkjent:

- gjør så få endringer som mulig
- behold eksisterende navngiving og struktur
- ikke skriv om fungerende kode uten grunn
- bruk korte kommentarer der de hjelper til med eksamensforklaringen
- vis en oppsummering av endringene etterpå
- kjør `npm run build` og `npm run lint`
- kontroller Nginx-konfigurasjonen med `nginx -t` på Ubuntu
- gi konkrete testkommandoer for begge subnettene

## Viktig sikkerhetsavklaring

Nginx står foran backend. Backend må bare stole på proxy-headeren for klient-IP når trafikken faktisk kommer fra den lokale Nginx-proxyen. Forklar hvordan dette håndteres i løsningen.

Ikke bruk `X-Forwarded-For` eller `X-Real-IP` direkte fra en offentlig klient uten å vurdere om klienten kan sende eller endre headeren selv.

## Mål

Resultatet skal være et brukerstøttesystem der:

- klienter fra `192.168.10.0/24` får begrenset brukerfunksjon
- klienter fra `192.168.20.0/24` får adminfunksjon
- alle andre klienter får HTTP 403
- database og eksisterende data er urørt
- løsningen er enkel å forklare på eksamen

Start med analyse og filoversikt. Ikke skriv kode før du har forklart planen og fått godkjenning.
