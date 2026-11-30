/* --------------------------------------------------------------------------
   Console di attacco (demo)
   -------------------------------------------------------------------------- */
/* Ogni passo: [ritardo ms, tipo, agente, testo, dettagli?]
   tipo: "run" = in corso, "ok" = completato, "find" = vulnerabilità dimostrata.
   Una campagna per scenario, in ogni lingua (stessi tempi, agenti e gravità). */
const CAMPAIGNS_I18N = {
  it: {
    ecommerce: {
      target: "shop.esempio.it",
      mode: "Campagna di test · black-box",
      agents: 6,
      steps: [
        [500, "run", "RECON", "mappatura della superficie di attacco"],
        [1500, "ok", "RECON", "48 endpoint · 6 moduli · 1 API di pagamento"],
        [900, "run", "INJ", "test parametri su /prodotti?cerca="],
        [900, "run", "ACL", "accesso a /account/ordini/{id} con un altro utente"],
        [1700, "find", "ACL", "Ordini di altri clienti visibili (IDOR)", { sev: "high", cvss: "8.1", poc: "GET /account/ordini/10431 → 200 OK · dati di un altro cliente" }],
        [1100, "run", "LOGIC", "manipolazione del carrello in fase di conferma"],
        [1800, "find", "LOGIC", "Prezzo del carrello modificabile dal browser", { sev: "crit", cvss: "9.1", poc: "POST /api/carrello/conferma · prezzo: 0.01 → ordine creato" }],
        [900, "run", "XSS", "payload nelle recensioni dei prodotti"],
        [1400, "find", "XSS", "XSS memorizzato nelle recensioni", { sev: "med", cvss: "5.4", poc: "<img onerror> eseguito nella pagina prodotto" }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
    saas: {
      target: "app.esempio.io",
      mode: "Campagna di test · autenticato",
      agents: 7,
      steps: [
        [500, "run", "RECON", "lettura specifica OpenAPI e ruoli utente"],
        [1400, "ok", "RECON", "112 endpoint · 3 ruoli · multi-tenant"],
        [900, "run", "AUTH", "analisi dei token di sessione JWT"],
        [1700, "find", "AUTH", "Token JWT accettato senza firma", { sev: "crit", cvss: "9.8", poc: 'alg: "none" · role: "admin" → accesso al pannello' }],
        [1000, "run", "ACL", "accesso ai workspace di altri clienti"],
        [1700, "find", "ACL", "Dati di un altro cliente leggibili", { sev: "high", cvss: "8.8", poc: "GET /api/v1/workspaces/2207/fatture → 200 OK" }],
        [900, "run", "API", "assegnazione di campi protetti"],
        [1400, "find", "API", "Un utente può cambiarsi il ruolo", { sev: "high", cvss: "8.1", poc: 'PATCH /api/v1/me { "ruolo": "owner" } → 200 OK' }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
    sanita: {
      target: "prenota.esempio-clinica.it",
      mode: "Campagna di test · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "mappatura area pazienti e prenotazioni"],
        [1400, "ok", "RECON", "31 endpoint · area riservata · download referti"],
        [900, "run", "ACL", "download dei referti senza autenticazione"],
        [1800, "find", "ACL", "Referti scaricabili senza login", { sev: "crit", cvss: "9.1", poc: "GET /referti/download?id=88213 → PDF di un paziente" }],
        [1000, "run", "SESS", "durata e invalidazione delle sessioni"],
        [1400, "find", "SESS", "La sessione resta valida dopo il logout", { sev: "med", cvss: "5.9", poc: "cookie riutilizzato dopo /logout → 200 OK" }],
        [900, "run", "CONFIG", "header di sicurezza e servizi esposti"],
        [1300, "find", "CONFIG", "Header di sicurezza mancanti", { sev: "low", cvss: "3.1", poc: "assenti Content-Security-Policy e HSTS" }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
    wordpress: {
      target: "www.esempio-azienda.it",
      mode: "Campagna di test · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "rilevamento tema, plugin e versioni"],
        [1400, "ok", "RECON", "WordPress · 14 plugin · 2 moduli di contatto"],
        [900, "run", "VULN", "confronto versioni con vulnerabilità note"],
        [1700, "find", "VULN", "Plugin obsoleto con vulnerabilità nota", { sev: "high", cvss: "8.8", poc: "upload di file non autorizzato · versione vulnerabile confermata" }],
        [1000, "run", "AUTH", "protezioni del pannello /wp-admin"],
        [1500, "find", "AUTH", "Login senza limite di tentativi", { sev: "med", cvss: "5.3", poc: "200 tentativi in 60 s · nessun blocco" }],
        [900, "run", "INFO", "enumerazione utenti e file esposti"],
        [1300, "find", "INFO", "Nomi utente amministratore esposti", { sev: "low", cvss: "3.7", poc: "GET /wp-json/wp/v2/users → elenco utenti" }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
    api: {
      target: "api.esempio.com",
      mode: "Campagna di test · autenticato",
      agents: 6,
      steps: [
        [500, "run", "RECON", "import collezione Postman e schemi"],
        [1400, "ok", "RECON", "76 endpoint · 2 versioni dell'API"],
        [900, "run", "SSRF", "parametri che accettano URL esterni"],
        [1800, "find", "SSRF", "Il server scarica URL interni (SSRF)", { sev: "high", cvss: "8.6", poc: "url=http://169.254.169.254/ → metadati cloud" }],
        [1000, "run", "INJ", "iniezioni nei filtri di ricerca"],
        [1700, "find", "INJ", "SQL injection nel filtro ordini", { sev: "crit", cvss: "9.8", poc: "?stato=' OR 1=1-- → tutti gli ordini restituiti" }],
        [900, "run", "RATE", "limiti di frequenza su login e OTP"],
        [1300, "find", "RATE", "Codice OTP indovinabile per tentativi", { sev: "high", cvss: "7.5", poc: "10.000 tentativi senza blocco su /v2/otp" }],
        [1000, "ok", "REPORT", "3 vulnerabilità dimostrate · correzioni pronte"],
      ],
    },
  },
  en: {
    ecommerce: {
      target: "shop.example.com",
      mode: "Test campaign · black-box",
      agents: 6,
      steps: [
        [500, "run", "RECON", "mapping the attack surface"],
        [1500, "ok", "RECON", "48 endpoints · 6 forms · 1 payment API"],
        [900, "run", "INJ", "testing parameters on /products?search="],
        [900, "run", "ACL", "accessing /account/orders/{id} as another user"],
        [1700, "find", "ACL", "Other customers' orders visible (IDOR)", { sev: "high", cvss: "8.1", poc: "GET /account/orders/10431 → 200 OK · another customer's data" }],
        [1100, "run", "LOGIC", "tampering with the cart at checkout"],
        [1800, "find", "LOGIC", "Cart price can be changed from the browser", { sev: "crit", cvss: "9.1", poc: "POST /api/cart/confirm · price: 0.01 → order created" }],
        [900, "run", "XSS", "payloads in product reviews"],
        [1400, "find", "XSS", "Stored XSS in reviews", { sev: "med", cvss: "5.4", poc: "<img onerror> executed on the product page" }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
    saas: {
      target: "app.example.io",
      mode: "Test campaign · authenticated",
      agents: 7,
      steps: [
        [500, "run", "RECON", "reading the OpenAPI spec and user roles"],
        [1400, "ok", "RECON", "112 endpoints · 3 roles · multi-tenant"],
        [900, "run", "AUTH", "analysing JWT session tokens"],
        [1700, "find", "AUTH", "JWT token accepted without a signature", { sev: "crit", cvss: "9.8", poc: 'alg: "none" · role: "admin" → admin panel access' }],
        [1000, "run", "ACL", "accessing other customers' workspaces"],
        [1700, "find", "ACL", "Another customer's data readable", { sev: "high", cvss: "8.8", poc: "GET /api/v1/workspaces/2207/invoices → 200 OK" }],
        [900, "run", "API", "mass assignment of protected fields"],
        [1400, "find", "API", "A user can change their own role", { sev: "high", cvss: "8.1", poc: 'PATCH /api/v1/me { "role": "owner" } → 200 OK' }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
    sanita: {
      target: "book.example-clinic.com",
      mode: "Test campaign · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "mapping the patient area and bookings"],
        [1400, "ok", "RECON", "31 endpoints · private area · report downloads"],
        [900, "run", "ACL", "downloading medical reports without authentication"],
        [1800, "find", "ACL", "Medical reports downloadable without login", { sev: "crit", cvss: "9.1", poc: "GET /reports/download?id=88213 → a patient's PDF" }],
        [1000, "run", "SESS", "session lifetime and invalidation"],
        [1400, "find", "SESS", "Session stays valid after logout", { sev: "med", cvss: "5.9", poc: "cookie reused after /logout → 200 OK" }],
        [900, "run", "CONFIG", "security headers and exposed services"],
        [1300, "find", "CONFIG", "Missing security headers", { sev: "low", cvss: "3.1", poc: "no Content-Security-Policy or HSTS" }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
    wordpress: {
      target: "www.example-company.com",
      mode: "Test campaign · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "detecting theme, plugins and versions"],
        [1400, "ok", "RECON", "WordPress · 14 plugins · 2 contact forms"],
        [900, "run", "VULN", "matching versions against known vulnerabilities"],
        [1700, "find", "VULN", "Outdated plugin with a known vulnerability", { sev: "high", cvss: "8.8", poc: "unauthorised file upload · vulnerable version confirmed" }],
        [1000, "run", "AUTH", "protections of the /wp-admin panel"],
        [1500, "find", "AUTH", "Login with no attempt limit", { sev: "med", cvss: "5.3", poc: "200 attempts in 60 s · no lockout" }],
        [900, "run", "INFO", "enumerating users and exposed files"],
        [1300, "find", "INFO", "Administrator usernames exposed", { sev: "low", cvss: "3.7", poc: "GET /wp-json/wp/v2/users → user list" }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
    api: {
      target: "api.example.com",
      mode: "Test campaign · authenticated",
      agents: 6,
      steps: [
        [500, "run", "RECON", "importing the Postman collection and schemas"],
        [1400, "ok", "RECON", "76 endpoints · 2 API versions"],
        [900, "run", "SSRF", "parameters that accept external URLs"],
        [1800, "find", "SSRF", "The server fetches internal URLs (SSRF)", { sev: "high", cvss: "8.6", poc: "url=http://169.254.169.254/ → cloud metadata" }],
        [1000, "run", "INJ", "injections in search filters"],
        [1700, "find", "INJ", "SQL injection in the order filter", { sev: "crit", cvss: "9.8", poc: "?status=' OR 1=1-- → all orders returned" }],
        [900, "run", "RATE", "rate limits on login and OTP"],
        [1300, "find", "RATE", "OTP code guessable by brute force", { sev: "high", cvss: "7.5", poc: "10,000 attempts without lockout on /v2/otp" }],
        [1000, "ok", "REPORT", "3 vulnerabilities proven · fixes ready"],
      ],
    },
  },
  ro: {
    ecommerce: {
      target: "shop.exemplu.ro",
      mode: "Campanie de test · black-box",
      agents: 6,
      steps: [
        [500, "run", "RECON", "cartografierea suprafeței de atac"],
        [1500, "ok", "RECON", "48 endpoint-uri · 6 formulare · 1 API de plată"],
        [900, "run", "INJ", "testarea parametrilor pe /produse?cauta="],
        [900, "run", "ACL", "acces la /cont/comenzi/{id} cu alt utilizator"],
        [1700, "find", "ACL", "Comenzile altor clienți sunt vizibile (IDOR)", { sev: "high", cvss: "8.1", poc: "GET /cont/comenzi/10431 → 200 OK · datele altui client" }],
        [1100, "run", "LOGIC", "manipularea coșului la confirmarea comenzii"],
        [1800, "find", "LOGIC", "Prețul din coș poate fi modificat din browser", { sev: "crit", cvss: "9.1", poc: "POST /api/cos/confirma · pret: 0.01 → comandă creată" }],
        [900, "run", "XSS", "payload-uri în recenziile produselor"],
        [1400, "find", "XSS", "XSS stocat în recenzii", { sev: "med", cvss: "5.4", poc: "<img onerror> executat în pagina produsului" }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
    saas: {
      target: "app.exemplu.io",
      mode: "Campanie de test · autentificat",
      agents: 7,
      steps: [
        [500, "run", "RECON", "citirea specificației OpenAPI și a rolurilor"],
        [1400, "ok", "RECON", "112 endpoint-uri · 3 roluri · multi-tenant"],
        [900, "run", "AUTH", "analiza token-urilor de sesiune JWT"],
        [1700, "find", "AUTH", "Token JWT acceptat fără semnătură", { sev: "crit", cvss: "9.8", poc: 'alg: "none" · role: "admin" → acces la panou' }],
        [1000, "run", "ACL", "acces la workspace-urile altor clienți"],
        [1700, "find", "ACL", "Datele altui client pot fi citite", { sev: "high", cvss: "8.8", poc: "GET /api/v1/workspaces/2207/facturi → 200 OK" }],
        [900, "run", "API", "atribuirea câmpurilor protejate"],
        [1400, "find", "API", "Un utilizator își poate schimba singur rolul", { sev: "high", cvss: "8.1", poc: 'PATCH /api/v1/me { "rol": "owner" } → 200 OK' }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
    sanita: {
      target: "programari.exemplu-clinica.ro",
      mode: "Campanie de test · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "cartografierea zonei pacienților și a programărilor"],
        [1400, "ok", "RECON", "31 endpoint-uri · zonă privată · descărcare rezultate"],
        [900, "run", "ACL", "descărcarea rezultatelor fără autentificare"],
        [1800, "find", "ACL", "Rezultate medicale descărcabile fără login", { sev: "crit", cvss: "9.1", poc: "GET /rezultate/descarca?id=88213 → PDF-ul unui pacient" }],
        [1000, "run", "SESS", "durata și invalidarea sesiunilor"],
        [1400, "find", "SESS", "Sesiunea rămâne validă după logout", { sev: "med", cvss: "5.9", poc: "cookie refolosit după /logout → 200 OK" }],
        [900, "run", "CONFIG", "header-e de securitate și servicii expuse"],
        [1300, "find", "CONFIG", "Lipsesc header-ele de securitate", { sev: "low", cvss: "3.1", poc: "lipsesc Content-Security-Policy și HSTS" }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
    wordpress: {
      target: "www.exemplu-firma.ro",
      mode: "Campanie de test · black-box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "detectarea temei, a plugin-urilor și a versiunilor"],
        [1400, "ok", "RECON", "WordPress · 14 plugin-uri · 2 formulare de contact"],
        [900, "run", "VULN", "compararea versiunilor cu vulnerabilități cunoscute"],
        [1700, "find", "VULN", "Plugin învechit cu vulnerabilitate cunoscută", { sev: "high", cvss: "8.8", poc: "încărcare de fișiere neautorizată · versiune vulnerabilă confirmată" }],
        [1000, "run", "AUTH", "protecțiile panoului /wp-admin"],
        [1500, "find", "AUTH", "Login fără limită de încercări", { sev: "med", cvss: "5.3", poc: "200 de încercări în 60 s · nicio blocare" }],
        [900, "run", "INFO", "enumerarea utilizatorilor și a fișierelor expuse"],
        [1300, "find", "INFO", "Numele utilizatorilor administratori sunt expuse", { sev: "low", cvss: "3.7", poc: "GET /wp-json/wp/v2/users → lista utilizatorilor" }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
    api: {
      target: "api.exemplu.com",
      mode: "Campanie de test · autentificat",
      agents: 6,
      steps: [
        [500, "run", "RECON", "importul colecției Postman și al schemelor"],
        [1400, "ok", "RECON", "76 endpoint-uri · 2 versiuni ale API-ului"],
        [900, "run", "SSRF", "parametri care acceptă URL-uri externe"],
        [1800, "find", "SSRF", "Serverul descarcă URL-uri interne (SSRF)", { sev: "high", cvss: "8.6", poc: "url=http://169.254.169.254/ → metadate cloud" }],
        [1000, "run", "INJ", "injecții în filtrele de căutare"],
        [1700, "find", "INJ", "SQL injection în filtrul de comenzi", { sev: "crit", cvss: "9.8", poc: "?stare=' OR 1=1-- → toate comenzile returnate" }],
        [900, "run", "RATE", "limite de frecvență la login și OTP"],
        [1300, "find", "RATE", "Codul OTP poate fi ghicit prin încercări", { sev: "high", cvss: "7.5", poc: "10.000 de încercări fără blocare pe /v2/otp" }],
        [1000, "ok", "REPORT", "3 vulnerabilități demonstrate · corecturi pregătite"],
      ],
    },
  },
  de: {
    ecommerce: {
      target: "shop.beispiel.de",
      mode: "Testkampagne · Black-Box",
      agents: 6,
      steps: [
        [500, "run", "RECON", "Angriffsfläche wird kartiert"],
        [1500, "ok", "RECON", "48 Endpunkte · 6 Formulare · 1 Zahlungs-API"],
        [900, "run", "INJ", "Parametertest auf /produkte?suche="],
        [900, "run", "ACL", "Zugriff auf /konto/bestellungen/{id} mit anderem Nutzer"],
        [1700, "find", "ACL", "Bestellungen anderer Kunden sichtbar (IDOR)", { sev: "high", cvss: "8.1", poc: "GET /konto/bestellungen/10431 → 200 OK · Daten eines anderen Kunden" }],
        [1100, "run", "LOGIC", "Manipulation des Warenkorbs beim Bestellabschluss"],
        [1800, "find", "LOGIC", "Warenkorbpreis im Browser änderbar", { sev: "crit", cvss: "9.1", poc: "POST /api/warenkorb/bestaetigen · preis: 0.01 → Bestellung angelegt" }],
        [900, "run", "XSS", "Payloads in Produktbewertungen"],
        [1400, "find", "XSS", "Gespeichertes XSS in Bewertungen", { sev: "med", cvss: "5.4", poc: "<img onerror> auf der Produktseite ausgeführt" }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
    saas: {
      target: "app.beispiel.io",
      mode: "Testkampagne · authentifiziert",
      agents: 7,
      steps: [
        [500, "run", "RECON", "OpenAPI-Spezifikation und Nutzerrollen werden gelesen"],
        [1400, "ok", "RECON", "112 Endpunkte · 3 Rollen · mandantenfähig"],
        [900, "run", "AUTH", "Analyse der JWT-Sitzungstoken"],
        [1700, "find", "AUTH", "JWT-Token ohne Signatur akzeptiert", { sev: "crit", cvss: "9.8", poc: 'alg: "none" · role: "admin" → Zugriff auf das Admin-Panel' }],
        [1000, "run", "ACL", "Zugriff auf Workspaces anderer Kunden"],
        [1700, "find", "ACL", "Daten eines anderen Kunden lesbar", { sev: "high", cvss: "8.8", poc: "GET /api/v1/workspaces/2207/rechnungen → 200 OK" }],
        [900, "run", "API", "Zuweisung geschützter Felder"],
        [1400, "find", "API", "Ein Nutzer kann seine eigene Rolle ändern", { sev: "high", cvss: "8.1", poc: 'PATCH /api/v1/me { "rolle": "owner" } → 200 OK' }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
    sanita: {
      target: "termine.beispiel-klinik.de",
      mode: "Testkampagne · Black-Box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "Patientenbereich und Terminbuchung werden kartiert"],
        [1400, "ok", "RECON", "31 Endpunkte · geschützter Bereich · Befund-Downloads"],
        [900, "run", "ACL", "Download von Befunden ohne Anmeldung"],
        [1800, "find", "ACL", "Befunde ohne Login herunterladbar", { sev: "crit", cvss: "9.1", poc: "GET /befunde/download?id=88213 → PDF eines Patienten" }],
        [1000, "run", "SESS", "Dauer und Ungültigmachung von Sitzungen"],
        [1400, "find", "SESS", "Sitzung bleibt nach dem Logout gültig", { sev: "med", cvss: "5.9", poc: "Cookie nach /logout wiederverwendet → 200 OK" }],
        [900, "run", "CONFIG", "Sicherheits-Header und offene Dienste"],
        [1300, "find", "CONFIG", "Fehlende Sicherheits-Header", { sev: "low", cvss: "3.1", poc: "kein Content-Security-Policy und kein HSTS" }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
    wordpress: {
      target: "www.beispiel-firma.de",
      mode: "Testkampagne · Black-Box",
      agents: 5,
      steps: [
        [500, "run", "RECON", "Erkennung von Theme, Plugins und Versionen"],
        [1400, "ok", "RECON", "WordPress · 14 Plugins · 2 Kontaktformulare"],
        [900, "run", "VULN", "Abgleich der Versionen mit bekannten Schwachstellen"],
        [1700, "find", "VULN", "Veraltetes Plugin mit bekannter Schwachstelle", { sev: "high", cvss: "8.8", poc: "unbefugter Datei-Upload · verwundbare Version bestätigt" }],
        [1000, "run", "AUTH", "Schutz des Bereichs /wp-admin"],
        [1500, "find", "AUTH", "Login ohne Begrenzung der Versuche", { sev: "med", cvss: "5.3", poc: "200 Versuche in 60 s · keine Sperre" }],
        [900, "run", "INFO", "Auflistung von Nutzern und offenen Dateien"],
        [1300, "find", "INFO", "Administrator-Nutzernamen sichtbar", { sev: "low", cvss: "3.7", poc: "GET /wp-json/wp/v2/users → Nutzerliste" }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
    api: {
      target: "api.beispiel.com",
      mode: "Testkampagne · authentifiziert",
      agents: 6,
      steps: [
        [500, "run", "RECON", "Import von Postman-Collection und Schemas"],
        [1400, "ok", "RECON", "76 Endpunkte · 2 API-Versionen"],
        [900, "run", "SSRF", "Parameter, die externe URLs akzeptieren"],
        [1800, "find", "SSRF", "Der Server ruft interne URLs ab (SSRF)", { sev: "high", cvss: "8.6", poc: "url=http://169.254.169.254/ → Cloud-Metadaten" }],
        [1000, "run", "INJ", "Injections in Suchfiltern"],
        [1700, "find", "INJ", "SQL-Injection im Bestellfilter", { sev: "crit", cvss: "9.8", poc: "?status=' OR 1=1-- → alle Bestellungen zurückgegeben" }],
        [900, "run", "RATE", "Ratenbegrenzung bei Login und OTP"],
        [1300, "find", "RATE", "OTP-Code durch Ausprobieren erratbar", { sev: "high", cvss: "7.5", poc: "10.000 Versuche ohne Sperre auf /v2/otp" }],
        [1000, "ok", "REPORT", "3 Schwachstellen nachgewiesen · Korrekturen bereit"],
      ],
    },
  },
};
const CAMPAIGNS = L(CAMPAIGNS_I18N);

const CONSOLE_TXT = L({
  it: { sev: { crit: "CRITICA", high: "ALTA", med: "MEDIA", low: "BASSA" }, agents: (n) => `${n} agenti attivi`, done: "campagna completata", found: "vulnerabilità dimostrata", poc: "✓ PoC verificata" },
  en: { sev: { crit: "CRITICAL", high: "HIGH", med: "MEDIUM", low: "LOW" }, agents: (n) => `${n} agents active`, done: "campaign completed", found: "vulnerability proven", poc: "✓ PoC verified" },
  ro: { sev: { crit: "CRITICĂ", high: "RIDICATĂ", med: "MEDIE", low: "SCĂZUTĂ" }, agents: (n) => `${n} agenți activi`, done: "campanie finalizată", found: "vulnerabilitate demonstrată", poc: "✓ PoC verificat" },
  de: { sev: { crit: "KRITISCH", high: "HOCH", med: "MITTEL", low: "NIEDRIG" }, agents: (n) => `${n} Agenten aktiv`, done: "Kampagne abgeschlossen", found: "Schwachstelle nachgewiesen", poc: "✓ PoC verifiziert" },
});
const SEV_LABEL = CONSOLE_TXT.sev;

class ConsoleDemo {
  constructor(el) {
    this.el = el;
    this.log = $("[data-console-log]", el);
    this.target = $("[data-console-target]", el);
    this.mode = $("[data-console-mode]", el);
    this.agents = $("[data-console-agents]", el);
    this.time = $("[data-console-time]", el);
    this.sev = Object.fromEntries($$("[data-sev]", el).map((b) => [b.dataset.sev, b]));
    this.run = 0;
    this.visible = false;
    this.started = false;
    this.t0 = 0;
    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !this.started) { this.started = true; this.play(el.dataset.console); }
    }, { threshold: 0.25 }).observe(el);
    setInterval(() => this.tick(), 250);
  }

  tick() {
    if (!this.t0 || !this.visible) return;
    const s = Math.floor((performance.now() - this.t0) / 1000);
    this.time.textContent = [s / 3600, (s / 60) % 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
  }

  async wait(ms, id) {
    const end = performance.now() + ms;
    while (performance.now() < end || !this.visible || document.hidden) {
      if (id !== this.run) throw new Error("stop");
      await sleep(Math.min(80, Math.max(16, end - performance.now())));
    }
    if (id !== this.run) throw new Error("stop");
  }

  reset(c) {
    this.log.replaceChildren();
    Object.values(this.sev).forEach((b) => { b.textContent = "0"; b.parentElement.classList.remove("is-hit"); });
    this.target.textContent = c.target;
    this.mode.textContent = c.mode;
    this.agents.textContent = CONSOLE_TXT.agents(c.agents);
    this.t0 = performance.now();
  }

  line(kind, agent, text, stamp) {
    const p = document.createElement("p");
    p.className = `cl cl--${kind}`;
    const t = document.createElement("span"); t.className = "cl__t"; t.textContent = stamp;
    const a = document.createElement("span"); a.className = "cl__a"; a.textContent = agent;
    const m = document.createElement("span"); m.className = "cl__m";
    m.textContent = (kind === "run" ? "▸ " : kind === "ok" ? "✓ " : "■ ") + text;
    p.append(t, a, m);
    this.log.appendChild(p);
    while (this.log.children.length > 14) this.log.firstElementChild.remove();
    return p;
  }

  finding(d, title) {
    const f = document.createElement("div");
    f.className = `finding finding--${d.sev}`;
    const top = document.createElement("div"); top.className = "finding__top";
    const pill = document.createElement("span"); pill.className = `sev-pill sev-pill--${d.sev}`; pill.textContent = `${SEV_LABEL[d.sev]} · CVSS ${d.cvss}`;
    const ok = document.createElement("span"); ok.className = "finding__ok"; ok.textContent = CONSOLE_TXT.poc;
    top.append(pill, ok);
    const h = document.createElement("p"); h.className = "finding__title"; h.textContent = title;
    const poc = document.createElement("p"); poc.className = "finding__pocline"; poc.textContent = d.poc;
    f.append(top, h, poc);
    this.log.appendChild(f);
    const b = this.sev[d.sev];
    b.textContent = String(Number(b.textContent) + 1);
    b.parentElement.classList.remove("is-hit"); void b.offsetWidth; b.parentElement.classList.add("is-hit");
  }

  stamp() {
    const s = Math.floor((performance.now() - this.t0) / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  async play(key) {
    const id = ++this.run;
    const c = CAMPAIGNS[key] || CAMPAIGNS.ecommerce;
    this.el.dataset.console = key;
    this.reset(c);

    if (REDUCED) {
      for (const [, kind, agent, text, d] of c.steps) {
        if (kind === "find") this.finding(d, text); else this.line(kind, agent, text, "--:--");
      }
      return;
    }
    try {
      for (;;) {
        for (const [delay, kind, agent, text, d] of c.steps) {
          await this.wait(delay, id);
          if (kind === "find") {
            this.line("find", agent, CONSOLE_TXT.found, this.stamp());
            await this.wait(350, id);
            this.finding(d, text);
          } else {
            this.line(kind, agent, text, this.stamp());
          }
        }
        this.agents.textContent = CONSOLE_TXT.done;
        await this.wait(6000, id);
        this.log.style.transition = "opacity .5s";
        this.log.style.opacity = "0";
        await this.wait(550, id);
        this.reset(c);
        this.log.style.opacity = "1";
      }
    } catch { /* riproduzione interrotta (cambio scenario) */ }
  }
}

function initConsoles() {
  $$("[data-console]").forEach((el) => {
    const demo = new ConsoleDemo(el);
    if (el.closest(".sectors__demo")) {
      const tabs = $$("[data-sector-tabs] [role=tab]");
      tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => {
          tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
          demo.started = true;
          demo.play(tab.dataset.sector);
        });
        tab.addEventListener("keydown", (e) => {
          const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          const next = tabs[(i + dir + tabs.length) % tabs.length];
          next.focus(); next.click();
        });
      });
    }
  });
}
