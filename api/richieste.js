// POST /api/richieste su Vercel: stesso contratto del server Rust (src/requests.rs), ma invece di salvare
// su disco (su Vercel il disco non è persistente) inoltra la richiesta, da server a server, alla pipeline
// contatti di core829.net, che la registra nel portale (portal.core829.net) e avvisa il team.
//
// Risposte: 201 ricevuta · 400 corpo non valido · 405 metodo · 422 errori per campo · 429 troppe richieste ·
// 502 inoltro non riuscito (il modulo mostra l'email di riserva).

const CRM_CONTACT_URL = process.env.CRM_CONTACT_URL || "https://core829.net/api/contact";
const SOURCE = "cyber.core829.net";

const TARGET_TYPES = {
  sito: "Sito web aziendale",
  ecommerce: "E-commerce",
  webapp: "Web app o piattaforma SaaS",
  api: "API",
  agenzia: "Siti dei clienti di un'agenzia",
  altro: "Più sistemi o altro",
};
const SERVICES = {
  "da-definire": "Non lo so ancora",
  checkup: "Check-up",
  completo: "Pentest completo",
  continuo: "Protezione continua",
  enterprise: "Enterprise",
};

// Messaggi nella lingua della pagina (campo "lang" inviato dal modulo: it, en, ro, de).
const MESSAGES = {
  it: {
    nome: "Inserisci nome e cognome.", azienda: "Inserisci il nome dell'azienda.", email: "Inserisci un indirizzo email valido.",
    telefono: "Il numero può contenere solo cifre, spazi e +.", target: "Inserisci l'indirizzo da testare, es. www.tuosito.it",
    tipo: "Seleziona il tipo di sistema.", servizio: "Seleziona un servizio valido.",
    autorizzazione: "Possiamo testare solo sistemi di cui sei titolare o per cui hai l'autorizzazione del titolare.",
    privacy: "Per inviare la richiesta serve il consenso all'informativa.",
    method: "Metodo non consentito.", invalid: "Richiesta non valida.", tooLarge: "Richiesta troppo grande.",
    rate: "Troppe richieste. Riprova tra qualche minuto.", ok: "Richiesta ricevuta.", check: "Controlla i campi evidenziati.",
    failed: "Invio non riuscito. Riprova o scrivici a hello@core829.net.",
  },
  en: {
    nome: "Enter your full name.", azienda: "Enter your company name.", email: "Enter a valid email address.",
    telefono: "The number can only contain digits, spaces and +.", target: "Enter the address to test, e.g. www.yoursite.com",
    tipo: "Select the type of system.", servizio: "Select a valid service.",
    autorizzazione: "We can only test systems you own or are authorised by the owner to have tested.",
    privacy: "To send the request you need to accept the privacy notice.",
    method: "Method not allowed.", invalid: "Invalid request.", tooLarge: "Request too large.",
    rate: "Too many requests. Please try again in a few minutes.", ok: "Request received.", check: "Check the highlighted fields.",
    failed: "Sending failed. Try again or email us at hello@core829.net.",
  },
  ro: {
    nome: "Introdu numele și prenumele.", azienda: "Introdu numele companiei.", email: "Introdu o adresă de email validă.",
    telefono: "Numărul poate conține doar cifre, spații și +.", target: "Introdu adresa de testat, de ex. www.siteultau.ro",
    tipo: "Selectează tipul de sistem.", servizio: "Selectează un serviciu valid.",
    autorizzazione: "Putem testa doar sisteme pe care le deții sau pentru care ai autorizarea titularului.",
    privacy: "Pentru a trimite cererea trebuie să accepți informarea privind confidențialitatea.",
    method: "Metodă nepermisă.", invalid: "Cerere nevalidă.", tooLarge: "Cerere prea mare.",
    rate: "Prea multe cereri. Încearcă din nou peste câteva minute.", ok: "Cerere primită.", check: "Verifică câmpurile evidențiate.",
    failed: "Trimiterea a eșuat. Încearcă din nou sau scrie-ne la hello@core829.net.",
  },
  de: {
    nome: "Bitte Vor- und Nachnamen eingeben.", azienda: "Bitte den Firmennamen eingeben.", email: "Bitte eine gültige E-Mail-Adresse eingeben.",
    telefono: "Die Nummer darf nur Ziffern, Leerzeichen und + enthalten.", target: "Bitte die zu testende Adresse eingeben, z. B. www.ihreseite.de",
    tipo: "Bitte die Art des Systems auswählen.", servizio: "Bitte eine gültige Leistung auswählen.",
    autorizzazione: "Wir testen nur Systeme, deren Inhaber Sie sind oder für die Sie die Erlaubnis des Inhabers haben.",
    privacy: "Zum Senden der Anfrage ist die Zustimmung zur Datenschutzerklärung nötig.",
    method: "Methode nicht erlaubt.", invalid: "Ungültige Anfrage.", tooLarge: "Anfrage zu groß.",
    rate: "Zu viele Anfragen. Bitte in einigen Minuten erneut versuchen.", ok: "Anfrage erhalten.", check: "Bitte die markierten Felder prüfen.",
    failed: "Senden fehlgeschlagen. Bitte erneut versuchen oder an hello@core829.net schreiben.",
  },
};
const langOf = (v) => (typeof v === "string" && Object.hasOwn(MESSAGES, v) ? v : "it");

// Limite in memoria per istanza: 5 invii ogni 10 minuti per IP (come il server Rust).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
const hits = new Map();
function allow(ip) {
  const now = Date.now();
  if (hits.size > 10000) for (const [k, v] of hits) if (now - v.t >= WINDOW_MS) hits.delete(k);
  const e = hits.get(ip);
  if (!e || now - e.t >= WINDOW_MS) {
    hits.set(ip, { n: 1, t: now });
    return true;
  }
  e.n += 1;
  return e.n <= MAX_HITS;
}

const clean = (v, max) =>
  (typeof v === "string" ? v : "")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);

function isEmail(e) {
  const at = e.indexOf("@");
  if (at < 1 || e.indexOf("@", at + 1) !== -1 || /\s/.test(e)) return false;
  const domain = e.slice(at + 1);
  return domain.includes(".") && !domain.startsWith(".") && !domain.endsWith(".");
}

function isSite(s) {
  const host = s.replace(/^https?:\/\//, "").split(/[/?#]/)[0] || "";
  return host.length >= 4 && host.includes(".") && /^[\p{L}\p{N}.:-]+$/u.test(host);
}

function validate(b, M) {
  const i = {
    nome: clean(b.nome, 120),
    azienda: clean(b.azienda, 160),
    email: clean(b.email, 254).toLowerCase(),
    telefono: clean(b.telefono, 40),
    target: clean(b.target, 300),
    tipo: clean(b.tipo, 40),
    servizio: clean(b.servizio, 40) || "da-definire",
    messaggio: clean(b.messaggio, 2000),
    autorizzazione: b.autorizzazione === true,
    privacy: b.privacy === true,
  };
  const errors = {};
  if ([...i.nome].length < 2) errors.nome = M.nome;
  if ([...i.azienda].length < 2) errors.azienda = M.azienda;
  if (!isEmail(i.email)) errors.email = M.email;
  if (i.telefono && !/^[0-9 +()\-./]+$/.test(i.telefono)) errors.telefono = M.telefono;
  if (!isSite(i.target)) errors.target = M.target;
  if (!TARGET_TYPES[i.tipo]) errors.tipo = M.tipo;
  if (!SERVICES[i.servizio]) errors.servizio = M.servizio;
  if (!i.autorizzazione) errors.autorizzazione = M.autorizzazione;
  if (!i.privacy) errors.privacy = M.privacy;
  return { i, errors };
}

const send = (res, status, body) => {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
};

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { ok: false, message: MESSAGES.it.method });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return send(res, 400, { ok: false, message: MESSAGES.it.invalid });
  const lang = langOf(body.lang);
  const M = MESSAGES[lang];
  if (JSON.stringify(body).length > 16 * 1024) return send(res, 413, { ok: false, message: M.tooLarge });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (!allow(ip)) return send(res, 429, { ok: false, message: M.rate });

  // Bot: campo trappola compilato o invio troppo veloce. Si risponde "ok" senza inoltrare, per non dare indizi.
  if (clean(body.fax, 200) !== "" || !(Number(body.elapsed_ms) >= 2500)) return send(res, 201, { ok: true, message: M.ok });

  const { i, errors } = validate(body, M);
  if (Object.keys(errors).length > 0) return send(res, 422, { ok: false, message: M.check, errors });

  const lines = [
    `[Richiesta da ${SOURCE} · Servizio: Cybersecurity · Pacchetto: ${SERVICES[i.servizio]}${lang !== "it" ? ` · Lingua: ${lang.toUpperCase()}` : ""}]`,
    `Sistema da testare: ${i.target} (${TARGET_TYPES[i.tipo]})`,
    i.telefono ? `Telefono: ${i.telefono}` : "",
    "Autorizzazione del titolare: dichiarata nel modulo (da verificare con autorizzazione scritta e prova di proprietà del dominio prima di qualsiasi test).",
  ].filter(Boolean);
  const payload = {
    name: i.nome,
    email: i.email,
    company: i.azienda,
    service: "Cybersecurity",
    budget: "",
    message: `${lines.join("\n")}\n\n${i.messaggio || "(Nessun messaggio aggiuntivo.)"}`,
    consent: true,
    website: "", // campo anti-bot di core829.net: sempre vuoto
    locale: lang,
  };

  try {
    const r = await fetch(CRM_CONTACT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) {
      console.error("[richieste] inoltro rifiutato", r.status);
      return send(res, 502, { ok: false, message: M.failed });
    }
  } catch (e) {
    console.error("[richieste] inoltro non riuscito", e && e.name);
    return send(res, 502, { ok: false, message: M.failed });
  }
  return send(res, 201, { ok: true, message: M.ok });
};
