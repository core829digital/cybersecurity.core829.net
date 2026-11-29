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

function validate(b) {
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
  if ([...i.nome].length < 2) errors.nome = "Inserisci nome e cognome.";
  if ([...i.azienda].length < 2) errors.azienda = "Inserisci il nome dell'azienda.";
  if (!isEmail(i.email)) errors.email = "Inserisci un indirizzo email valido.";
  if (i.telefono && !/^[0-9 +()\-./]+$/.test(i.telefono)) errors.telefono = "Il numero può contenere solo cifre, spazi e +.";
  if (!isSite(i.target)) errors.target = "Inserisci l'indirizzo da testare, es. www.tuosito.it";
  if (!TARGET_TYPES[i.tipo]) errors.tipo = "Seleziona il tipo di sistema.";
  if (!SERVICES[i.servizio]) errors.servizio = "Seleziona un servizio valido.";
  if (!i.autorizzazione) errors.autorizzazione = "Possiamo testare solo sistemi di cui sei titolare o per cui hai l'autorizzazione del titolare.";
  if (!i.privacy) errors.privacy = "Per inviare la richiesta serve il consenso all'informativa.";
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
    return send(res, 405, { ok: false, message: "Metodo non consentito." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return send(res, 400, { ok: false, message: "Richiesta non valida." });
  if (JSON.stringify(body).length > 16 * 1024) return send(res, 413, { ok: false, message: "Richiesta troppo grande." });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (!allow(ip)) return send(res, 429, { ok: false, message: "Troppe richieste. Riprova tra qualche minuto." });

  // Bot: campo trappola compilato o invio troppo veloce. Si risponde "ok" senza inoltrare, per non dare indizi.
  if (clean(body.fax, 200) !== "" || !(Number(body.elapsed_ms) >= 2500)) return send(res, 201, { ok: true, message: "Richiesta ricevuta." });

  const { i, errors } = validate(body);
  if (Object.keys(errors).length > 0) return send(res, 422, { ok: false, message: "Controlla i campi evidenziati.", errors });

  const lines = [
    `[Richiesta da ${SOURCE} · Servizio: Cybersecurity · Pacchetto: ${SERVICES[i.servizio]}]`,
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
    locale: "it",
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
      return send(res, 502, { ok: false, message: "Invio non riuscito. Riprova o scrivici a hello@core829.net." });
    }
  } catch (e) {
    console.error("[richieste] inoltro non riuscito", e && e.name);
    return send(res, 502, { ok: false, message: "Invio non riuscito. Riprova o scrivici a hello@core829.net." });
  }
  return send(res, 201, { ok: true, message: "Richiesta ricevuta." });
};
