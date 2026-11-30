//! CORE829 Cybersecurity — landing e servizio richieste di penetration test.
//!
//! Un unico binario: template compilati (Askama), asset incorporati (rust-embed),
//! endpoint per le richieste dei clienti. La dashboard interna CORE829 verrà
//! montata su questo stesso router nella fase successiva.

mod assets;
mod catalog;
mod company;
mod config;
mod encoded;
mod i18n;
mod pages;
mod requests;
mod security;

use std::{net::SocketAddr, sync::Arc, time::Duration};

use axum::{
    Router,
    http::StatusCode,
    routing::{get, post},
};
use tower_http::{
    limit::RequestBodyLimitLayer, timeout::TimeoutLayer, trace::TraceLayer,
};
use tracing_subscriber::{EnvFilter, fmt};

use crate::{config::Config, pages::Pages, requests::RequestStore};

/// Stato condiviso tra gli handler.
#[derive(Clone)]
pub struct AppState {
    pub pages: Arc<Pages>,
    pub store: Arc<RequestStore>,
    pub limiter: Arc<requests::RateLimiter>,
    pub config: Arc<Config>,
}

#[tokio::main]
async fn main() {
    fmt()
        .with_env_filter(
            EnvFilter::try_from_default_env().unwrap_or_else(|_| "core829_cyber=info,tower_http=warn".into()),
        )
        .init();

    let config = Arc::new(Config::from_env());
    let pages = Arc::new(Pages::render(&config).expect("rendering dei template fallito"));

    // `core829-cyber export <cartella>`: scrive il sito come file statici (hosting senza server, es. Vercel) ed esce.
    let args: Vec<String> = std::env::args().collect();
    if args.get(1).map(String::as_str) == Some("export") {
        let dir = std::path::PathBuf::from(args.get(2).map_or("public", String::as_str));
        export(&pages, &dir).unwrap_or_else(|e| panic!("esportazione in {} fallita: {e}", dir.display()));
        return;
    }
    let pages_count = pages.count();
    let store = Arc::new(
        RequestStore::open(&config.data_dir)
            .await
            .expect("impossibile aprire l'archivio richieste"),
    );

    let state = AppState {
        pages,
        store,
        limiter: Arc::new(requests::RateLimiter::new(5, Duration::from_secs(600))),
        config: config.clone(),
    };

    let app = router(state);

    let addr = SocketAddr::from(([0, 0, 0, 0], config.port));
    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .unwrap_or_else(|e| panic!("bind su {addr} fallito: {e}"));
    let (css, js) = assets::bundle_sizes();
    tracing::info!(
        "CORE829 Cyber online su http://{addr} · {} pagine · css {} KB · js {} KB · asset v{}",
        pages_count,
        css / 1024,
        js / 1024,
        assets::version()
    );

    axum::serve(listener, app.into_make_service_with_connect_info::<SocketAddr>())
        .with_graceful_shutdown(shutdown_signal())
        .await
        .expect("server terminato con errore");
}

/// Ricrea da zero `dir` con pagine e asset (stesso contenuto servito dal binario).
fn export(pages: &Pages, dir: &std::path::Path) -> std::io::Result<()> {
    if dir.exists() {
        std::fs::remove_dir_all(dir)?;
    }
    let write = |rel: &str, data: &[u8]| -> std::io::Result<()> {
        let path = dir.join(rel);
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent)?;
        }
        std::fs::write(path, data)
    };
    let mut count = 0;
    for (file, data) in pages.static_files() {
        write(&file, data)?;
        count += 1;
    }
    for (path, data) in assets::files() {
        write(&format!("assets/{path}"), data)?;
        count += 1;
    }
    tracing::info!("esportati {count} file in {} (asset v{})", dir.display(), assets::version());
    Ok(())
}

fn router(state: AppState) -> Router {
    Router::new()
        .route("/robots.txt", get(pages::robots))
        .route("/sitemap.xml", get(pages::sitemap))
        .route("/healthz", get(|| async { "ok" }))
        .route("/favicon.ico", get(assets::favicon))
        .route("/assets/{*path}", get(assets::serve))
        .route("/api/richieste", post(requests::create))
        .fallback(pages::serve)
        .layer(RequestBodyLimitLayer::new(16 * 1024))
        .layer(TimeoutLayer::with_status_code(
            StatusCode::REQUEST_TIMEOUT,
            Duration::from_secs(15),
        ))
        .layer(security::headers())
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}

async fn shutdown_signal() {
    let ctrl_c = async {
        let _ = tokio::signal::ctrl_c().await;
    };
    #[cfg(unix)]
    let terminate = async {
        if let Ok(mut s) = tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate()) {
            s.recv().await;
        }
    };
    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! { _ = ctrl_c => {}, _ = terminate => {} }
    tracing::info!("arresto in corso…");
}
