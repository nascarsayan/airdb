use std::collections::HashMap;

#[cfg(not(target_arch = "wasm32"))]
use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::{
    extract::{FromRequestParts, Query},
    http::{Request, StatusCode, header},
    response::{IntoResponse, Response},
};

use crate::db::random_hex;

fn open_packet(sid: &str) -> String {
    format!(
        "0{{\"sid\":\"{sid}\",\"upgrades\":[],\"pingInterval\":25000,\"pingTimeout\":20000,\"maxPayload\":1000000}}"
    )
}

#[cfg(not(target_arch = "wasm32"))]
async fn connected(mut socket: WebSocket) {
    let sid = random_hex(16);
    if socket
        .send(Message::Text(open_packet(&sid).into()))
        .await
        .is_err()
    {
        return;
    }
    if socket
        .send(Message::Text(format!("40{{\"sid\":\"{sid}\"}}").into()))
        .await
        .is_err()
    {
        return;
    }
    while let Some(Ok(message)) = socket.recv().await {
        match message {
            Message::Text(text) if text.as_str() == "2" => {
                if socket.send(Message::Text("3".into())).await.is_err() {
                    break;
                }
            }
            Message::Text(_) => {}
            Message::Ping(payload) => {
                if socket.send(Message::Pong(payload)).await.is_err() {
                    break;
                }
            }
            Message::Close(_) => break,
            _ => {}
        }
    }
}

pub async fn socket_io(request: Request<axum::body::Body>) -> Response {
    let (mut parts, _) = request.into_parts();
    let query = match Query::<HashMap<String, String>>::from_request_parts(&mut parts, &()).await {
        Ok(query) => query.0,
        Err(error) => return error.into_response(),
    };
    match query.get("transport").map(String::as_str) {
        #[cfg(not(target_arch = "wasm32"))]
        Some("websocket") => match WebSocketUpgrade::from_request_parts(&mut parts, &()).await {
            Ok(upgrade) => upgrade.on_upgrade(connected).into_response(),
            Err(error) => error.into_response(),
        },
        Some("polling") => {
            let sid = random_hex(16);
            let body = format!("{}\u{001e}40{{\"sid\":\"{sid}\"}}", open_packet(&sid));
            (
                StatusCode::OK,
                [(header::CONTENT_TYPE, "text/plain; charset=UTF-8")],
                body,
            )
                .into_response()
        }
        _ => (StatusCode::BAD_REQUEST, "Unsupported transport").into_response(),
    }
}
