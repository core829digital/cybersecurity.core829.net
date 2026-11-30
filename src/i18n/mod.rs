//! Lingue del sito: italiano (riferimento, sulla radice "/"), inglese, rumeno e tedesco (/en, /ro, /de).
//!
//! Ogni lingua ha i propri testi di pagina (`templates/<lingua>/`) e qui i dati che le pagine mostrano:
//! menu, listino, domande frequenti, voci del modulo e contatti. Le chiavi (id dei piani, valori del modulo)
//! sono uguali in tutte le lingue: cambiano solo le etichette.

mod de;
mod en;
mod ro;

use crate::{
    catalog::{FAQ, FaqGroup, PLANS_INFO, Plan},
    company::{CORE829, Company},
    requests::{SERVICES, TARGET_TYPES},
};

/// Voce del menu principale.
pub struct NavItem {
    pub href: &'static str,
    pub label: &'static str,
}

pub type Options = &'static [(&'static str, &'static str)];

pub struct Lang {
    /// Codice ISO (attributo `lang`, hreflang).
    pub code: &'static str,
    /// Prefisso degli indirizzi: "" per l'italiano, "/en" ecc. per le altre lingue.
    pub prefix: &'static str,
    /// Nome della lingua nella lingua stessa (selettore).
    pub label: &'static str,
    pub og_locale: &'static str,
    pub nav: &'static [NavItem],
    pub plans: &'static [Plan],
    pub faq: &'static [FaqGroup],
    pub target_types: Options,
    pub services: Options,
    pub co: &'static Company,
}

const NAV_IT: &[NavItem] = &[
    NavItem { href: "/servizi", label: "Servizi" },
    NavItem { href: "/metodo", label: "Metodo" },
    NavItem { href: "/vulnerabilita", label: "Vulnerabilità" },
    NavItem { href: "/report", label: "Report" },
    NavItem { href: "/prezzi", label: "Prezzi" },
    NavItem { href: "/chi-siamo", label: "Chi siamo" },
];

pub const IT: Lang = Lang {
    code: "it",
    prefix: "",
    label: "Italiano",
    og_locale: "it_IT",
    nav: NAV_IT,
    plans: PLANS_INFO,
    faq: FAQ,
    target_types: TARGET_TYPES,
    services: SERVICES,
    co: &CORE829,
};

/// Tutte le lingue, nell'ordine del selettore. L'italiano è la lingua di riferimento.
pub const LANGS: &[&Lang] = &[&IT, &en::EN, &ro::RO, &de::DE];

/// Lingua di un percorso ("/en/prezzi" → inglese); se il primo segmento non è una lingua, italiano.
pub fn for_path(path: &str) -> &'static Lang {
    let first = path.trim_start_matches('/').split('/').next().unwrap_or("");
    LANGS.iter().copied().find(|l| !l.prefix.is_empty() && l.code == first).unwrap_or(&IT)
}
