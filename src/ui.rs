use axum::{
    body::Body,
    http::{Method, StatusCode, Uri, header},
    response::{IntoResponse, Response},
};
use rust_embed::RustEmbed;

#[derive(RustEmbed)]
#[folder = "assets/nocodb-ui/"]
struct Assets;

const BACKEND_PREFIXES: &[&str] = &[
    "/api",
    "/auth",
    "/jobs",
    "/download",
    "/dl",
    "/dltemp",
    "/mcp",
    "/data",
    "/socket.io",
];

fn not_found(method: &Method, path: &str) -> Response {
    (
        StatusCode::NOT_FOUND,
        [(header::CONTENT_TYPE, "application/json")],
        serde_json::json!({ "msg": format!("Cannot {method} {path}") }).to_string(),
    )
        .into_response()
}

fn response(method: &Method, path: &str, asset_path: &str, data: Vec<u8>) -> Response {
    let mime = mime_guess::from_path(asset_path).first_or_octet_stream();
    let cache = if mime == mime_guess::mime::TEXT_HTML
        || asset_path.starts_with("_nuxt/builds/")
        || asset_path == "nc.txt"
    {
        "no-cache, must-revalidate"
    } else if asset_path.starts_with("_nuxt/") {
        "public, max-age=31536000, immutable"
    } else {
        "public, max-age=3600"
    };
    let mut builder = Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, mime.essence_str())
        .header(header::CONTENT_LENGTH, data.len())
        .header(header::CACHE_CONTROL, cache);
    if !path.starts_with("/base/") && !path.contains("/view/") && !path.contains("/form/") {
        builder = builder
            .header("x-frame-options", "SAMEORIGIN")
            .header("content-security-policy", "frame-ancestors 'self'");
    }
    if method == Method::HEAD {
        builder.body(Body::empty()).unwrap()
    } else {
        builder.body(Body::from(data)).unwrap()
    }
}

pub async fn serve(method: Method, uri: Uri) -> Response {
    if method != Method::GET && method != Method::HEAD {
        return (StatusCode::METHOD_NOT_ALLOWED, "Method Not Allowed").into_response();
    }
    let path = uri.path();
    if path.split('/').any(|segment| segment == "..") {
        return not_found(&method, path);
    }
    if BACKEND_PREFIXES
        .iter()
        .any(|prefix| path == *prefix || path.starts_with(&format!("{prefix}/")))
    {
        return not_found(&method, path);
    }

    let lookup = if path == "/" {
        "index.html"
    } else {
        &path[1..]
    };
    if let Some(file) = Assets::get(lookup) {
        return response(&method, path, lookup, file.data.into_owned());
    }
    if path
        .rsplit('/')
        .next()
        .is_some_and(|segment| segment.contains('.'))
    {
        return not_found(&method, path);
    }

    // Nuxt emits route-specific shells for some prerendered pages. Prefer one
    // when available, then use the generic SPA shell for history-mode routes.
    let route_index = format!("{lookup}/index.html");
    if let Some(file) = Assets::get(&route_index) {
        return response(&method, path, &route_index, file.data.into_owned());
    }
    if let Some(file) = Assets::get("index.html") {
        return response(&method, path, "index.html", file.data.into_owned());
    }
    not_found(&method, path)
}
