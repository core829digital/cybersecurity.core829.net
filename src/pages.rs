//! Pagine HTML: renderizzate e pre-compresse una volta all'avvio, poi servite dalla memoria.

use std::collections::HashMap;

use askama::Template;
use axum::{
    extract::State,
    http::{HeaderMap, HeaderValue, StatusCode, Uri},
    response::{IntoResponse, Redirect, Response},
};

use crate::{
    AppState, assets,
    catalog::{FaqGroup, Plan},
    company::Company,
    config::Config,
    encoded::Encoded,
    i18n::{self, IT, LANGS, Lang, NavItem},
};

/// Contesto comune a tutte le pagine.
pub struct Ctx<'a> {
    pub v: &'a str,
    pub site_url: &'a str,
    pub year: i32,
    /// Percorso della pagina (es. "/servizi", "/en/servizi").
    pub path: String,
    /// Nome breve della pagina (briciole di pane).
    pub name: &'static str,
    /// Lingua della pagina e testi/dati che ne dipendono.
    pub lang: &'static Lang,
    pub nav: &'static [NavItem],
    pub co: &'static Company,
    pub plans: &'static [Plan],
    pub target_types: &'static [(&'static str, &'static str)],
    pub services: &'static [(&'static str, &'static str)],
    pub faq: &'static [FaqGroup],
    /// La stessa pagina nelle altre lingue: (codice, nome della lingua, indirizzo relativo, è la lingua attuale).
    pub alternates: Vec<(&'static str, &'static str, String, bool)>,
}

impl Ctx<'_> {
    /// `true` se la voce di menu corrisponde alla pagina corrente.
    pub fn is_active(&self, href: &str) -> bool {
        self.path == href
    }

    /// Indirizzo della home nella lingua della pagina ("/" o "/en").
    pub fn home(&self) -> &'static str {
        if self.lang.prefix.is_empty() { "/" } else { self.lang.prefix }
    }

    /// Dati strutturati FAQPage, già serializzati e sicuri dentro `<script>`.
    pub fn faq_jsonld(&self) -> String {
        let entities: Vec<_> = self
            .faq
            .iter()
            .flat_map(|g| g.items.iter())
            .map(|(q, a)| {
                serde_json::json!({
                    "@type": "Question",
                    "name": q,
                    "acceptedAnswer": { "@type": "Answer", "text": a }
                })
            })
            .collect();
        let json = serde_json::json!({ "@type": "FAQPage", "mainEntity": entities });
        json.to_string().replace("</", "<\\/")
    }
}

macro_rules! templates {
    ($($ty:ident => $file:literal;)*) => {
        $(
            #[derive(Template)]
            #[template(path = $file)]
            struct $ty<'a> { c: &'a Ctx<'a> }
        )*
    };
}

templates! {
    HomeIt => "it/index.html";
    HomeEn => "en/index.html";
    HomeRo => "ro/index.html";
    HomeDe => "de/index.html";
    ServiziIt => "it/servizi.html";
    ServiziEn => "en/servizi.html";
    ServiziRo => "ro/servizi.html";
    ServiziDe => "de/servizi.html";
    MetodoIt => "it/metodo.html";
    MetodoEn => "en/metodo.html";
    MetodoRo => "ro/metodo.html";
    MetodoDe => "de/metodo.html";
    VulnerabilitaIt => "it/vulnerabilita.html";
    VulnerabilitaEn => "en/vulnerabilita.html";
    VulnerabilitaRo => "ro/vulnerabilita.html";
    VulnerabilitaDe => "de/vulnerabilita.html";
    ReportIt => "it/report.html";
    ReportEn => "en/report.html";
    ReportRo => "ro/report.html";
    ReportDe => "de/report.html";
    PrezziIt => "it/prezzi.html";
    PrezziEn => "en/prezzi.html";
    PrezziRo => "ro/prezzi.html";
    PrezziDe => "de/prezzi.html";
    ConformitaIt => "it/conformita.html";
    ConformitaEn => "en/conformita.html";
    ConformitaRo => "ro/conformita.html";
    ConformitaDe => "de/conformita.html";
    FaqIt => "it/faq.html";
    FaqEn => "en/faq.html";
    FaqRo => "ro/faq.html";
    FaqDe => "de/faq.html";
    ChiSiamoIt => "it/chi-siamo.html";
    ChiSiamoEn => "en/chi-siamo.html";
    ChiSiamoRo => "ro/chi-siamo.html";
    ChiSiamoDe => "de/chi-siamo.html";
    ContattiIt => "it/contatti.html";
    ContattiEn => "en/contatti.html";
    ContattiRo => "ro/contatti.html";
    ContattiDe => "de/contatti.html";
    PrivacyIt => "it/privacy.html";
    PrivacyEn => "en/privacy.html";
    PrivacyRo => "ro/privacy.html";
    PrivacyDe => "de/privacy.html";
    NotFoundIt => "it/404.html";
    NotFoundEn => "en/404.html";
    NotFoundRo => "ro/404.html";
    NotFoundDe => "de/404.html";
}

type Render = fn(&Ctx) -> askama::Result<String>;

/// Una pagina del sito in tutte le lingue (ordine: it, en, ro, de, come `i18n::LANGS`).
struct PageDef {
    /// Segmento dell'indirizzo, uguale in tutte le lingue ("" = home).
    slug: &'static str,
    /// Priorità nella sitemap ("0" = esclusa).
    prio: &'static str,
    names: [&'static str; 4],
    render: [Render; 4],
}

const PAGES: &[PageDef] = &[
    PageDef {
        slug: "",
        prio: "1.0",
        names: ["Home", "Home", "Acasă", "Startseite"],
        render: [|c| HomeIt { c }.render(), |c| HomeEn { c }.render(), |c| HomeRo { c }.render(), |c| HomeDe { c }.render()],
    },
    PageDef {
        slug: "servizi",
        prio: "0.9",
        names: ["Servizi", "Services", "Servicii", "Leistungen"],
        render: [|c| ServiziIt { c }.render(), |c| ServiziEn { c }.render(), |c| ServiziRo { c }.render(), |c| ServiziDe { c }.render()],
    },
    PageDef {
        slug: "metodo",
        prio: "0.8",
        names: ["Metodo", "Method", "Metodă", "Methode"],
        render: [|c| MetodoIt { c }.render(), |c| MetodoEn { c }.render(), |c| MetodoRo { c }.render(), |c| MetodoDe { c }.render()],
    },
    PageDef {
        slug: "vulnerabilita",
        prio: "0.8",
        names: ["Vulnerabilità", "Vulnerabilities", "Vulnerabilități", "Schwachstellen"],
        render: [|c| VulnerabilitaIt { c }.render(), |c| VulnerabilitaEn { c }.render(), |c| VulnerabilitaRo { c }.render(), |c| VulnerabilitaDe { c }.render()],
    },
    PageDef {
        slug: "report",
        prio: "0.7",
        names: ["Report", "Report", "Raport", "Bericht"],
        render: [|c| ReportIt { c }.render(), |c| ReportEn { c }.render(), |c| ReportRo { c }.render(), |c| ReportDe { c }.render()],
    },
    PageDef {
        slug: "prezzi",
        prio: "0.9",
        names: ["Prezzi", "Pricing", "Prețuri", "Preise"],
        render: [|c| PrezziIt { c }.render(), |c| PrezziEn { c }.render(), |c| PrezziRo { c }.render(), |c| PrezziDe { c }.render()],
    },
    PageDef {
        slug: "conformita",
        prio: "0.7",
        names: ["Conformità e regole", "Compliance and rules", "Conformitate și reguli", "Compliance und Regeln"],
        render: [|c| ConformitaIt { c }.render(), |c| ConformitaEn { c }.render(), |c| ConformitaRo { c }.render(), |c| ConformitaDe { c }.render()],
    },
    PageDef {
        slug: "faq",
        prio: "0.6",
        names: ["Domande frequenti", "FAQ", "Întrebări frecvente", "Häufige Fragen"],
        render: [|c| FaqIt { c }.render(), |c| FaqEn { c }.render(), |c| FaqRo { c }.render(), |c| FaqDe { c }.render()],
    },
    PageDef {
        slug: "chi-siamo",
        prio: "0.6",
        names: ["Chi siamo", "About us", "Despre noi", "Über uns"],
        render: [|c| ChiSiamoIt { c }.render(), |c| ChiSiamoEn { c }.render(), |c| ChiSiamoRo { c }.render(), |c| ChiSiamoDe { c }.render()],
    },
    PageDef {
        slug: "contatti",
        prio: "0.9",
        names: ["Contatti", "Contact", "Contact", "Kontakt"],
        render: [|c| ContattiIt { c }.render(), |c| ContattiEn { c }.render(), |c| ContattiRo { c }.render(), |c| ContattiDe { c }.render()],
    },
    PageDef {
        slug: "privacy",
        prio: "0.3",
        names: ["Privacy e cookie", "Privacy and cookies", "Confidențialitate și cookie-uri", "Datenschutz und Cookies"],
        render: [|c| PrivacyIt { c }.render(), |c| PrivacyEn { c }.render(), |c| PrivacyRo { c }.render(), |c| PrivacyDe { c }.render()],
    },
    PageDef {
        slug: "404",
        prio: "0",
        names: ["Pagina non trovata", "Page not found", "Pagină negăsită", "Seite nicht gefunden"],
        render: [|c| NotFoundIt { c }.render(), |c| NotFoundEn { c }.render(), |c| NotFoundRo { c }.render(), |c| NotFoundDe { c }.render()],
    },
];

/// Indirizzo di una pagina in una lingua: "/" e "/servizi" in italiano, "/en" e "/en/servizi" nelle altre.
fn path_for(lang: &Lang, slug: &str) -> String {
    match (lang.prefix.is_empty(), slug.is_empty()) {
        (true, true) => "/".to_string(),
        (true, false) => format!("/{slug}"),
        (false, true) => lang.prefix.to_string(),
        (false, false) => format!("{}/{slug}", lang.prefix),
    }
}

const HTML: &str = "text/html; charset=utf-8";
const HTML_CACHE: &str = "public, no-cache";

/// Pagine già renderizzate e compresse.
pub struct Pages {
    by_path: HashMap<String, Encoded>,
    /// Pagina 404 per lingua (codice → pagina).
    not_found: HashMap<&'static str, Encoded>,
    robots: Encoded,
    sitemap: Encoded,
}

impl Pages {
    pub fn render(config: &Config) -> Result<Self, askama::Error> {
        let v = assets::version();
        let year = time::OffsetDateTime::now_utc().year();
        let site_url = config.site_url.as_str();
        let mut by_path = HashMap::new();
        let mut not_found = HashMap::new();
        let mut urls = String::new();

        for page in PAGES {
            let alternates = |current: &str| -> Vec<(&'static str, &'static str, String, bool)> {
                LANGS.iter().map(|l| (l.code, l.label, path_for(l, page.slug), l.code == current)).collect()
            };
            for (i, lang) in LANGS.iter().copied().enumerate() {
                let path = path_for(lang, page.slug);
                let ctx = Ctx {
                    v,
                    site_url,
                    year,
                    path: path.clone(),
                    name: page.names[i],
                    lang,
                    nav: lang.nav,
                    co: lang.co,
                    plans: lang.plans,
                    target_types: lang.target_types,
                    services: lang.services,
                    faq: lang.faq,
                    alternates: alternates(lang.code),
                };
                let html = Encoded::new((page.render[i])(&ctx)?.into_bytes(), HTML, HTML_CACHE, true);
                if page.slug == "404" {
                    not_found.insert(lang.code, html);
                    continue;
                }
                let links: String = LANGS
                    .iter()
                    .map(|l| format!("    <xhtml:link rel=\"alternate\" hreflang=\"{}\" href=\"{site_url}{}\"/>\n", l.code, path_for(l, page.slug)))
                    .collect();
                urls.push_str(&format!(
                    "  <url><loc>{site_url}{path}</loc><priority>{}</priority>\n{links}    <xhtml:link rel=\"alternate\" hreflang=\"x-default\" href=\"{site_url}{}\"/>\n  </url>\n",
                    page.prio,
                    path_for(&IT, page.slug)
                ));
                by_path.insert(path, html);
            }
        }

        let robots = format!("User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: {site_url}/sitemap.xml\n");
        let sitemap = format!(
            "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
             <urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\" xmlns:xhtml=\"http://www.w3.org/1999/xhtml\">\n{urls}</urlset>\n"
        );
        Ok(Self {
            by_path,
            not_found,
            robots: Encoded::new(robots.into_bytes(), "text/plain; charset=utf-8", "public, max-age=3600", false),
            sitemap: Encoded::new(sitemap.into_bytes(), "application/xml; charset=utf-8", "public, max-age=3600", true),
        })
    }

    pub fn count(&self) -> usize {
        self.by_path.len()
    }

    /// File per un hosting statico (es. Vercel con `cleanUrls`): "/" → index.html, "/servizi" → servizi.html,
    /// la 404 in 404.html, più robots.txt e sitemap.xml. Stesso HTML servito dal binario.
    pub fn static_files(&self) -> Vec<(String, &[u8])> {
        let mut out: Vec<(String, &[u8])> = self
            .by_path
            .iter()
            .map(|(path, page)| {
                let file = if *path == "/" { "index.html".to_string() } else { format!("{}.html", path.trim_start_matches('/')) };
                (file, page.raw())
            })
            .collect();
        // Su un hosting statico la 404 è una sola: quella italiana (le altre restano nel server Rust).
        if let Some(nf) = self.not_found.get(IT.code) {
            out.push(("404.html".into(), nf.raw()));
        }
        out.push(("robots.txt".into(), self.robots.raw()));
        out.push(("sitemap.xml".into(), self.sitemap.raw()));
        out.sort_by(|a, b| a.0.cmp(&b.0));
        out
    }
}

/// Serve la pagina corrispondente al percorso, oppure la 404.
pub async fn serve(State(s): State<AppState>, uri: Uri, headers: HeaderMap) -> Response {
    let path = uri.path();
    if path.len() > 1 && path.ends_with('/') {
        return Redirect::permanent(path.trim_end_matches('/')).into_response();
    }
    let mut res = match s.pages.by_path.get(path) {
        Some(p) => p.respond(&headers, StatusCode::OK),
        None => s.pages.not_found[i18n::for_path(path).code].respond(&headers, StatusCode::NOT_FOUND),
    };
    res.headers_mut().insert(
        "speculation-rules",
        HeaderValue::from_static("\"/assets/speculation.json\""),
    );
    res
}

pub async fn robots(State(s): State<AppState>, headers: HeaderMap) -> Response {
    s.pages.robots.respond(&headers, StatusCode::OK)
}

pub async fn sitemap(State(s): State<AppState>, headers: HeaderMap) -> Response {
    s.pages.sitemap.respond(&headers, StatusCode::OK)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn all_pages_render() {
        let cfg = Config::from_env();
        let pages = Pages::render(&cfg).expect("rendering");
        let per_lang = PAGES.iter().filter(|p| p.slug != "404").count();
        assert_eq!(pages.count(), per_lang * LANGS.len());
        for lang in LANGS {
            assert!(pages.not_found.contains_key(lang.code), "manca la 404 in {}", lang.code);
            for p in PAGES.iter().filter(|p| p.slug != "404") {
                let path = path_for(lang, p.slug);
                assert!(pages.by_path.contains_key(&path), "manca {path}");
            }
        }
    }

    #[test]
    fn paths_and_language_detection() {
        assert_eq!(path_for(&IT, ""), "/");
        assert_eq!(path_for(&IT, "prezzi"), "/prezzi");
        assert_eq!(path_for(LANGS[1], ""), "/en");
        assert_eq!(path_for(LANGS[1], "prezzi"), "/en/prezzi");
        assert_eq!(i18n::for_path("/de/faq").code, "de");
        assert_eq!(i18n::for_path("/servizi").code, "it");
        assert_eq!(i18n::for_path("/english").code, "it");
    }
}
