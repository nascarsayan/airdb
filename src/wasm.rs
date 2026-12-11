use std::sync::{Arc, OnceLock};

use axum::{
    body::Body,
    http::{HeaderName, HeaderValue, Method, Request},
};
use http_body_util::BodyExt;
use js_sys::{Array, Object, Reflect, Uint8Array};
use tower::ServiceExt;
use wasm_bindgen::prelude::*;

use crate::{AppState, db::Database, routes};

static STATE: OnceLock<Arc<AppState>> = OnceLock::new();

#[wasm_bindgen]
pub fn init_airdb(seed_sql: &str) -> Result<(), JsValue> {
    if STATE.get().is_some() {
        return Ok(());
    }
    let (db, jwt_secret) = Database::open_in_memory_with_sql(seed_sql)
        .map_err(|e| JsValue::from_str(&format!("Failed to init AirDB: {e}")))?;
    let _ = STATE.set(Arc::new(AppState { db, jwt_secret }));
    Ok(())
}

#[wasm_bindgen]
pub async fn handle_request(
    method: String,
    path_and_query: String,
    headers_json: String,
    body: Vec<u8>,
) -> Result<JsValue, JsValue> {
    let state = STATE
        .get()
        .cloned()
        .ok_or_else(|| JsValue::from_str("AirDB WASM not initialized"))?;

    let method = Method::from_bytes(method.as_bytes())
        .map_err(|e| JsValue::from_str(&format!("Invalid method: {e}")))?;
    let mut builder = Request::builder().method(method).uri(&path_and_query);

    if let Ok(pairs) = serde_json::from_str::<Vec<(String, String)>>(&headers_json) {
        for (k, v) in pairs {
            if let (Ok(name), Ok(val)) = (
                HeaderName::from_bytes(k.as_bytes()),
                HeaderValue::from_str(&v),
            ) {
                builder = builder.header(name, val);
            }
        }
    }

    let request = builder
        .body(Body::from(body))
        .map_err(|e| JsValue::from_str(&format!("Request build failed: {e}")))?;

    let app = routes().with_state(state);
    let response = app
        .oneshot(request)
        .await
        .map_err(|e| JsValue::from_str(&format!("Router error: {e}")))?;

    let status = response.status().as_u16();
    let headers_arr = Array::new();
    for (k, v) in response.headers() {
        if let Ok(val) = v.to_str() {
            let pair = Array::new();
            pair.push(&JsValue::from_str(k.as_str()));
            pair.push(&JsValue::from_str(val));
            headers_arr.push(&pair);
        }
    }
    let collected = response
        .into_body()
        .collect()
        .await
        .map_err(|e| JsValue::from_str(&format!("Body read failed: {e}")))?;
    let bytes = collected.to_bytes();
    let js_body = Uint8Array::from(bytes.as_ref());

    let result = Object::new();
    Reflect::set(&result, &"status".into(), &JsValue::from(status))?;
    Reflect::set(&result, &"headers".into(), &headers_arr)?;
    Reflect::set(&result, &"body".into(), &js_body)?;
    Ok(result.into())
}
