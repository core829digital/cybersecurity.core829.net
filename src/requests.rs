//! Richieste dei clienti inviate dal modulo della landing.
//!
//! Fase attuale: ogni richiesta valida viene aggiunta come riga JSON a
//! `DATA_DIR/richieste.jsonl` (scrittura serializzata + fsync). Nella fase
//! successiva lo stesso `RequestStore` passerà a PostgreSQL e alimenterà la
//! dashboard interna CORE829, senza cambiare il contratto dell'API.

use std::{
    collections::{BTreeMap, HashMap},
    net::{IpAddr, SocketAddr},
    path::{Path, PathBuf},
    time::{Duration, Instant},
};

use axum::{
    Json,
    extract::{ConnectInfo, State, rejection::JsonRejection},
    http::{HeaderMap, StatusCode},
    response::{IntoResponse, Response},
};
use serde::{Deserialize, Serialize};
use serde_json::json;
use time::{OffsetDateTime, format_description::well_known::Rfc3339};
use tokio::{fs::OpenOptions, io::AsyncWriteExt, sync::Mutex};
use uuid::Uuid;

use crate::AppState;

/// Tipi di sistema da testare.
pub const TARGET_TYPES: &[(&str, &str)] = &[
    ("sito", "Sito web aziendale"),
    ("ecommerce", "E-commerce"),
    ("webapp", "Web app o piattaforma SaaS"),
    ("api", "API"),
    ("agenzia", "Siti dei clienti di un'agenzia"),
    ("altro", "Più sistemi o altro"),
];

/// Servizi richiedibili.
pub const SERVICES: &[(&str, &str)] = &[
    ("da-definire", "Non lo so ancora"),
    ("checkup", "Check-up"),
    ("completo", "Pentest completo"),
    ("continuo", "Protezione continua"),
    ("enterprise", "Enterprise"),
];

#[derive(Debug, Deserialize)]
pub struct RequestInput {
    #[serde(default)]
    nome: String,
    #[serde(default)]
    azienda: String,
    #[serde(default)]
    email: String,
    #[serde(default)]
    telefono: String,
    /// Indirizzo del sistema da testare.
    #[serde(default)]
    target: String,
    #[serde(default)]
    tipo: String,
    #[serde(default)]
    servizio: String,
    #[serde(default)]
    messaggio: String,
    /// Dichiarazione: titolare del sistema o autorizzato dal titolare.
    #[serde(default)]
    autorizzazione: bool,
    #[serde(default)]
    privacy: bool,
    /// Campo trappola invisibile: se compilato, è un bot.
    #[serde(default)]
    fax: String,
    /// Millisecondi trascorsi tra il caricamento della pagina e l'invio.
    #[serde(default)]
    elapsed_ms: u64,
    /// Lingua della pagina (it, en, ro, de): sceglie la lingua dei messaggi di risposta.
    #[serde(default)]
    lang: String,
}

/// Messaggi di risposta per lingua: (chiave, it, en, ro, de).
const MESSAGES: &[(&str, [&str; 4])] = &[
    ("nome", ["Inserisci nome e cognome.", "Enter your full name.", "Introdu numele și prenumele.", "Bitte Vor- und Nachnamen eingeben."]),
    ("azienda", ["Inserisci il nome dell'azienda.", "Enter your company name.", "Introdu numele companiei.", "Bitte den Firmennamen eingeben."]),
    ("email", ["Inserisci un indirizzo email valido.", "Enter a valid email address.", "Introdu o adresă de email validă.", "Bitte eine gültige E-Mail-Adresse eingeben."]),
    ("telefono", ["Il numero può contenere solo cifre, spazi e +.", "The number can only contain digits, spaces and +.", "Numărul poate conține doar cifre, spații și +.", "Die Nummer darf nur Ziffern, Leerzeichen und + enthalten."]),
    ("target", ["Inserisci l'indirizzo da testare, es. www.tuosito.it", "Enter the address to test, e.g. www.yoursite.com", "Introdu adresa de testat, de ex. www.siteultau.ro", "Bitte die zu testende Adresse eingeben, z. B. www.ihreseite.de"]),
    ("tipo", ["Seleziona il tipo di sistema.", "Select the type of system.", "Selectează tipul de sistem.", "Bitte die Art des Systems auswählen."]),
    ("servizio", ["Seleziona un servizio valido.", "Select a valid service.", "Selectează un serviciu valid.", "Bitte eine gültige Leistung auswählen."]),
    ("autorizzazione", ["Possiamo testare solo sistemi di cui sei titolare o per cui hai l'autorizzazione del titolare.", "We can only test systems you own or are authorised by the owner to have tested.", "Putem testa doar sisteme pe care le deții sau pentru care ai autorizarea titularului.", "Wir testen nur Systeme, deren Inhaber Sie sind oder für die Sie die Erlaubnis des Inhabers haben."]),
    ("privacy", ["Per inviare la richiesta serve il consenso all'informativa.", "To send the request you need to accept the privacy notice.", "Pentru a trimite cererea trebuie să accepți informarea privind confidențialitatea.", "Zum Senden der Anfrage ist die Zustimmung zur Datenschutzerklärung nötig."]),
    ("invalid", ["Richiesta non valida.", "Invalid request.", "Cerere nevalidă.", "Ungültige Anfrage."]),
    ("rate", ["Troppe richieste. Riprova tra qualche minuto.", "Too many requests. Please try again in a few minutes.", "Prea multe cereri. Încearcă din nou peste câteva minute.", "Zu viele Anfragen. Bitte in einigen Minuten erneut versuchen."]),
    ("ok", ["Richiesta ricevuta.", "Request received.", "Cerere primită.", "Anfrage erhalten."]),
    ("check", ["Controlla i campi evidenziati.", "Check the highlighted fields.", "Verifică câmpurile evidențiate.", "Bitte die markierten Felder prüfen."]),
];

/// Messaggio nella lingua indicata (italiano se la lingua non è gestita).
fn msg(lang: &str, key: &str) -> &'static str {
    let i = match lang { "en" => 1, "ro" => 2, "de" => 3, _ => 0 };
    MESSAGES.iter().find(|(k, _)| *k == key).map_or("", |(_, t)| t[i])
}

#[derive(Debug, Serialize)]
struct StoredRequest<'a> {
    id: Uuid,
    received_at: String,
    status: &'static str,
    source: &'static str,
    nome: &'a str,
    azienda: &'a str,
    email: &'a str,
    telefono: &'a str,
    target: &'a str,
    tipo: &'a str,
    servizio: &'a str,
    messaggio: &'a str,
    authorization_declared: bool,
    privacy_accepted: bool,
}

/// Normalizza e valida l'input; restituisce gli errori per campo, in italiano.
fn validate(mut i: RequestInput) -> Result<RequestInput, BTreeMap<&'static str, &'static str>> {
    let lang = i.lang.clone();
    let clean = |s: &str, max: usize| -> String {
        s.chars()
            .filter(|c| !c.is_control() || *c == '\n')
            .collect::<String>()
            .trim()
            .chars()
            .take(max)
            .collect()
    };
    i.nome = clean(&i.nome, 120);
    i.azienda = clean(&i.azienda, 160);
    i.email = clean(&i.email, 254).to_lowercase();
    i.telefono = clean(&i.telefono, 40);
    i.target = clean(&i.target, 300);
    i.messaggio = clean(&i.messaggio, 2000);

    let mut errors = BTreeMap::new();
    if i.nome.chars().count() < 2 {
        errors.insert("nome", msg(&lang, "nome"));
    }
    if i.azienda.chars().count() < 2 {
        errors.insert("azienda", msg(&lang, "azienda"));
    }
    if !is_email(&i.email) {
        errors.insert("email", msg(&lang, "email"));
    }
    if !i.telefono.is_empty()
        && !i
            .telefono
            .chars()
            .all(|c| c.is_ascii_digit() || " +()-./".contains(c))
    {
        errors.insert("telefono", msg(&lang, "telefono"));
    }
    if !is_site(&i.target) {
        errors.insert("target", msg(&lang, "target"));
    }
    if !TARGET_TYPES.iter().any(|(k, _)| *k == i.tipo) {
        errors.insert("tipo", msg(&lang, "tipo"));
    }
    if i.servizio.is_empty() {
        i.servizio = "da-definire".into();
    }
    if !SERVICES.iter().any(|(k, _)| *k == i.servizio) {
        errors.insert("servizio", msg(&lang, "servizio"));
    }
    if !i.autorizzazione {
        errors.insert("autorizzazione", msg(&lang, "autorizzazione"));
    }
    if !i.privacy {
        errors.insert("privacy", msg(&lang, "privacy"));
    }
    if errors.is_empty() { Ok(i) } else { Err(errors) }
}

fn is_email(e: &str) -> bool {
    let Some((local, domain)) = e.split_once('@') else {
        return false;
    };
    !local.is_empty()
        && domain.contains('.')
        && !domain.starts_with('.')
        && !domain.ends_with('.')
        && !e.chars().any(char::is_whitespace)
        && !domain.contains('@')
}

fn is_site(s: &str) -> bool {
    let host = s
        .trim_start_matches("https://")
        .trim_start_matches("http://")
        .split(['/', '?', '#'])
        .next()
        .unwrap_or("");
    host.len() >= 4
        && host.contains('.')
        && host
            .chars()
            .all(|c| c.is_alphanumeric() || c == '.' || c == '-' || c == ':')
}

/// Archivio append-only delle richieste.
pub struct RequestStore {
    path: PathBuf,
    lock: Mutex<()>,
}

impl RequestStore {
    pub async fn open(dir: &Path) -> std::io::Result<Self> {
        tokio::fs::create_dir_all(dir).await?;
        Ok(Self {
            path: dir.join("richieste.jsonl"),
            lock: Mutex::new(()),
        })
    }

    async fn append(&self, line: &str) -> std::io::Result<()> {
        let _guard = self.lock.lock().await;
        let mut f = OpenOptions::new()
            .create(true)
            .append(true)
            .open(&self.path)
            .await?;
        f.write_all(line.as_bytes()).await?;
        f.write_all(b"\n").await?;
        f.sync_data().await
    }
}

/// Limite semplice a finestra fissa per IP (in memoria).
pub struct RateLimiter {
    max: u32,
    window: Duration,
    hits: std::sync::Mutex<HashMap<IpAddr, (u32, Instant)>>,
}

impl RateLimiter {
    pub fn new(max: u32, window: Duration) -> Self {
        Self { max, window, hits: Default::default() }
    }

    fn allow(&self, ip: IpAddr) -> bool {
        let now = Instant::now();
        let mut hits = self.hits.lock().unwrap_or_else(|e| e.into_inner());
        if hits.len() > 10_000 {
            hits.retain(|_, (_, t)| now.duration_since(*t) < self.window);
        }
        let entry = hits.entry(ip).or_insert((0, now));
        if now.duration_since(entry.1) >= self.window {
            *entry = (0, now);
        }
        entry.0 += 1;
        entry.0 <= self.max
    }
}

fn client_ip(addr: SocketAddr, headers: &HeaderMap, trust_proxy: bool) -> IpAddr {
    if trust_proxy
        && let Some(ip) = headers
            .get("x-forwarded-for")
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.split(',').next())
            .and_then(|v| v.trim().parse().ok())
    {
        return ip;
    }
    addr.ip()
}

fn accepted(lang: &str) -> Response {
    (
        StatusCode::CREATED,
        Json(json!({ "ok": true, "message": msg(lang, "ok") })),
    )
        .into_response()
}

pub async fn create(
    State(state): State<AppState>,
    ConnectInfo(addr): ConnectInfo<SocketAddr>,
    headers: HeaderMap,
    body: Result<Json<RequestInput>, JsonRejection>,
) -> Response {
    let Ok(Json(input)) = body else {
        return (
            StatusCode::BAD_REQUEST,
            Json(json!({ "ok": false, "message": msg("it", "invalid") })),
        )
            .into_response();
    };
    let lang = input.lang.clone();

    if !state
        .limiter
        .allow(client_ip(addr, &headers, state.config.trust_proxy))
    {
        return (
            StatusCode::TOO_MANY_REQUESTS,
            Json(json!({ "ok": false, "message": msg(&lang, "rate") })),
        )
            .into_response();
    }

    // Bot: rispondiamo "ok" senza salvare, per non dare indizi.
    if !input.fax.is_empty() || input.elapsed_ms < 2500 {
        tracing::warn!("richiesta scartata dai filtri anti-spam");
        return accepted(&lang);
    }

    let input = match validate(input) {
        Ok(i) => i,
        Err(errors) => {
            return (
                StatusCode::UNPROCESSABLE_ENTITY,
                Json(json!({ "ok": false, "message": msg(&lang, "check"), "errors": errors })),
            )
                .into_response();
        }
    };

    let record = StoredRequest {
        id: Uuid::new_v4(),
        received_at: OffsetDateTime::now_utc()
            .format(&Rfc3339)
            .unwrap_or_default(),
        status: "nuova",
        source: "landing",
        nome: &input.nome,
        azienda: &input.azienda,
        email: &input.email,
        telefono: &input.telefono,
        target: &input.target,
        tipo: &input.tipo,
        servizio: &input.servizio,
        messaggio: &input.messaggio,
        authorization_declared: input.autorizzazione,
        privacy_accepted: input.privacy,
    };

    let line = match serde_json::to_string(&record) {
        Ok(l) => l,
        Err(e) => {
            tracing::error!("serializzazione richiesta fallita: {e}");
            return server_error();
        }
    };

    if let Err(e) = state.store.append(&line).await {
        tracing::error!("salvataggio richiesta fallito: {e}");
        return server_error();
    }

    tracing::info!(id = %record.id, tipo = record.tipo, servizio = record.servizio, "nuova richiesta");
    accepted(&lang)
}

fn server_error() -> Response {
    (
        StatusCode::INTERNAL_SERVER_ERROR,
        Json(json!({
            "ok": false,
            "message": "Non siamo riusciti a registrare la richiesta. Scrivici a hello@core829.net."
        })),
    )
        .into_response()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn valid() -> RequestInput {
        RequestInput {
            nome: "Mario Rossi".into(),
            azienda: "Esempio Shop SRL".into(),
            email: "Mario@Example.it ".into(),
            telefono: "+39 333 123 4567".into(),
            target: "https://shop.example.it/".into(),
            tipo: "ecommerce".into(),
            servizio: String::new(),
            messaggio: "Vorremmo testare il checkout prima dei saldi.".into(),
            autorizzazione: true,
            privacy: true,
            fax: String::new(),
            elapsed_ms: 10_000,
            lang: String::new(),
        }
    }

    #[test]
    fn messages_follow_the_language() {
        let mut bad = valid();
        bad.email = "x".into();
        bad.lang = "de".into();
        let errors = validate(bad).expect_err("email non valida");
        assert_eq!(errors["email"], "Bitte eine gültige E-Mail-Adresse eingeben.");
        assert_eq!(msg("en", "ok"), "Request received.");
        assert_eq!(msg("ro", "check"), "Verifică câmpurile evidențiate.");
        assert_eq!(msg("xx", "ok"), "Richiesta ricevuta.");
    }

    #[test]
    fn accepts_valid_input_and_normalizes() {
        let v = validate(valid()).expect("valido");
        assert_eq!(v.email, "mario@example.it");
        assert_eq!(v.servizio, "da-definire");
    }

    #[test]
    fn rejects_missing_fields() {
        let mut i = valid();
        i.email = "non-una-email".into();
        i.target = "x".into();
        i.tipo = "boh".into();
        i.autorizzazione = false;
        i.privacy = false;
        let e = validate(i).unwrap_err();
        assert!(e.contains_key("email"));
        assert!(e.contains_key("target"));
        assert!(e.contains_key("tipo"));
        assert!(e.contains_key("autorizzazione"));
        assert!(e.contains_key("privacy"));
    }

    #[test]
    fn rate_limiter_blocks_after_max() {
        let rl = RateLimiter::new(2, Duration::from_secs(60));
        let ip: IpAddr = "1.2.3.4".parse().unwrap();
        assert!(rl.allow(ip));
        assert!(rl.allow(ip));
        assert!(!rl.allow(ip));
    }
}
