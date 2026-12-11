#[cfg(not(target_arch = "wasm32"))]
#[tokio::main]
async fn main() -> anyhow::Result<()> {
    use std::{net::SocketAddr, sync::Arc, time::Instant};
    use tower_http::{
        cors::{Any, CorsLayer},
        trace::TraceLayer,
    };

    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "airdb=info,tower_http=info".into()),
        )
        .init();
    let database_path = std::env::var("AIRDB_DB")
        .or_else(|_| std::env::var("NC_DB"))
        .unwrap_or_else(|_| "airdb.db".to_string());
    let (db, jwt_secret) = airdb::db::Database::open(&database_path)?;
    let state = Arc::new(airdb::AppState {
        db,
        jwt_secret,
        started: Instant::now(),
    });
    let host = std::env::var("AIRDB_HOST")
        .or_else(|_| std::env::var("NC_HOST"))
        .unwrap_or_else(|_| "0.0.0.0".to_string());
    let port = std::env::var("AIRDB_PORT")
        .or_else(|_| std::env::var("NC_PORT"))
        .unwrap_or_else(|_| "8080".to_string());
    let address: SocketAddr = format!("{host}:{port}").parse()?;
    let listener = tokio::net::TcpListener::bind(address).await?;
    tracing::info!(%address, database = database_path, "AirDB listening");
    axum::serve(
        listener,
        airdb::routes()
            .fallback(airdb::ui::serve)
            .layer(
                CorsLayer::new()
                    .allow_origin(Any)
                    .allow_headers(Any)
                    .allow_methods(Any),
            )
            .layer(TraceLayer::new_for_http())
            .with_state(state),
    )
    .await?;
    Ok(())
}

#[cfg(target_arch = "wasm32")]
fn main() {}
