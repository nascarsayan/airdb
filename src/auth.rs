use std::{collections::HashMap, sync::Arc};

use argon2::{
    Argon2,
    password_hash::{PasswordHasher, PasswordVerifier, phc::PasswordHash},
};
use axum::{
    Json,
    extract::{Query, State},
    http::{HeaderMap, HeaderValue, header},
    response::{IntoResponse, Response},
};
use chrono::{Duration, Utc};
use jsonwebtoken::{Algorithm, DecodingKey, EncodingKey, Header, Validation, decode, encode};
use rusqlite::{Connection, OptionalExtension, Row, params};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use sha2::{Digest, Sha256};

use crate::{
    AppState,
    db::{id, now, random_hex},
    error::{AppError, Result},
};

#[derive(Debug, Clone, Serialize, Deserialize)]
struct Claims {
    id: String,
    email: String,
    roles: Option<String>,
    token_version: String,
    iat: usize,
    exp: usize,
}

#[derive(Debug, Clone)]
pub struct User {
    pub id: String,
    pub email: String,
    password: Option<String>,
    firstname: Option<String>,
    lastname: Option<String>,
    display_name: Option<String>,
    roles: Option<String>,
    token_version: String,
    blocked: bool,
    blocked_reason: Option<String>,
    meta: Option<String>,
}

impl User {
    fn from_row(row: &Row<'_>) -> rusqlite::Result<Self> {
        Ok(Self {
            id: row.get("id")?,
            email: row.get("email")?,
            password: row.get("password")?,
            firstname: row.get("firstname")?,
            lastname: row.get("lastname")?,
            display_name: row.get("display_name")?,
            roles: row.get("roles")?,
            token_version: row.get("token_version")?,
            blocked: row.get::<_, i64>("blocked")? != 0,
            blocked_reason: row.get("blocked_reason")?,
            meta: row.get("meta")?,
        })
    }

    fn by_email(connection: &Connection, email: &str) -> Result<Option<Self>> {
        Ok(connection
            .query_row(
                "SELECT * FROM nc_users_v2 WHERE email = ?1 COLLATE NOCASE",
                [email],
                Self::from_row,
            )
            .optional()?)
    }

    fn by_id(connection: &Connection, id: &str) -> Result<Option<Self>> {
        Ok(connection
            .query_row(
                "SELECT * FROM nc_users_v2 WHERE id = ?1",
                [id],
                Self::from_row,
            )
            .optional()?)
    }

    fn public_json(&self) -> Value {
        json!({
            "id": self.id,
            "email": self.email,
            "email_verified": null,
            "roles": roles_json(self.roles.as_deref()),
            "token_version": self.token_version,
            "blocked": self.blocked,
            "blocked_reason": self.blocked_reason,
            "deleted_at": null,
            "is_deleted": false,
            "meta": self.meta,
            "display_name": self.display_name,
            "user_name": null,
            "bio": null,
            "location": null,
            "website": null,
            "avatar": null,
            "firstname": self.firstname,
            "lastname": self.lastname,
            "is_new_user": false,
            "canonical_email": self.email,
            "stripe_customer_id": null,
            "totp_enabled": false,
            "last_active_at": null,
            "sessions_revoked_at": null,
            "workspace_roles": null,
            "base_roles": null,
            "org_roles": null,
            "teams": [],
            "base_teams": [],
            "isAuthorized": true,
            "extra": {},
            "identity_hash": null,
            "featureFlags": {}
        })
    }
}

fn roles_json(roles: Option<&str>) -> Value {
    let roles = roles.unwrap_or("");
    let map: serde_json::Map<String, Value> = roles
        .split(',')
        .filter(|role| !role.trim().is_empty())
        .map(|role| (role.trim().to_string(), Value::Bool(true)))
        .collect();
    Value::Object(map)
}

fn issue_token(state: &AppState, user: &User) -> Result<String> {
    let issued_at = Utc::now();
    let claims = Claims {
        id: user.id.clone(),
        email: user.email.clone(),
        roles: user.roles.clone(),
        token_version: user.token_version.clone(),
        iat: issued_at.timestamp() as usize,
        exp: (issued_at + Duration::hours(10)).timestamp() as usize,
    };
    let key = EncodingKey::from_secret(state.jwt_secret.as_bytes()).map_err(AppError::internal)?;
    encode(&Header::new(Algorithm::HS256), &claims, &key).map_err(AppError::internal)
}

fn cookie(headers: &HeaderMap, name: &str) -> Option<String> {
    headers
        .get(header::COOKIE)?
        .to_str()
        .ok()?
        .split(';')
        .filter_map(|part| part.trim().split_once('='))
        .find(|(key, _)| *key == name)
        .map(|(_, value)| value.to_string())
}

fn access_token(headers: &HeaderMap) -> Option<String> {
    headers
        .get("xc-auth")
        .and_then(|value| value.to_str().ok())
        .map(str::to_string)
        .or_else(|| cookie(headers, "nc_token"))
}

pub fn authenticate(state: &AppState, headers: &HeaderMap) -> Result<User> {
    let token =
        access_token(headers).ok_or_else(|| AppError::Forbidden("Not allowed".to_string()))?;
    let mut validation = Validation::new(Algorithm::HS256);
    validation.set_required_spec_claims(&["exp"]);
    let key = DecodingKey::from_secret(state.jwt_secret.as_bytes()).map_err(AppError::internal)?;
    let claims = decode::<Claims>(&token, &key, &validation)
        .map_err(|_| AppError::Unauthorized("Token Expired. Please login again.".to_string()))?
        .claims;
    let connection = state.db.connection()?;
    let user = User::by_id(&connection, &claims.id)?
        .ok_or_else(|| AppError::Unauthorized("User not found".to_string()))?;
    if user.blocked || user.token_version != claims.token_version {
        return Err(AppError::Unauthorized(
            "Token Expired. Please login again.".to_string(),
        ));
    }
    Ok(user)
}

fn refresh_hash(token: &str) -> String {
    hex::encode(Sha256::digest(token.as_bytes()))
}

fn issue_refresh_token(connection: &Connection, user_id: &str) -> Result<String> {
    let token = random_hex(40);
    connection.execute(
        "INSERT INTO nc_refresh_tokens (id, fk_user_id, token_hash, expires_at, created_at) VALUES (?1, ?2, ?3, ?4, ?5)",
        params![
            id("r", 15),
            user_id,
            refresh_hash(&token),
            (Utc::now() + Duration::days(7)).to_rfc3339(),
            now()
        ],
    )?;
    Ok(token)
}

fn token_response(token: String, refresh: Option<String>) -> Response {
    let mut response = Json(json!({ "token": token.clone() })).into_response();
    response.headers_mut().append(
        header::SET_COOKIE,
        HeaderValue::from_str(&format!(
            "nc_token={token}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=36000"
        ))
        .expect("JWT is cookie-safe"),
    );
    if let Some(refresh) = refresh {
        response.headers_mut().append(
            header::SET_COOKIE,
            HeaderValue::from_str(&format!(
                "refresh_token={refresh}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800"
            ))
            .expect("refresh token is cookie-safe"),
        );
    }
    response
}

pub async fn signin(
    State(state): State<Arc<AppState>>,
    Json(body): Json<Value>,
) -> Result<Response> {
    let email = body
        .get("email")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    let password = body.get("password").and_then(Value::as_str).unwrap_or("");
    let user = {
        let connection = state.db.connection()?;
        User::by_email(&connection, email)?
    }
    .ok_or_else(|| AppError::Unauthorized("Invalid email or password".to_string()))?;
    let hash = user
        .password
        .as_deref()
        .ok_or_else(|| AppError::Unauthorized("Invalid email or password".to_string()))?;
    let valid = PasswordHash::new(hash).ok().is_some_and(|parsed| {
        Argon2::default()
            .verify_password(password.as_bytes(), &parsed)
            .is_ok()
    });
    if !valid || user.blocked {
        return Err(AppError::Unauthorized(
            "Invalid email or password".to_string(),
        ));
    }
    let refresh = {
        let connection = state.db.connection()?;
        issue_refresh_token(&connection, &user.id)?
    };
    Ok(token_response(issue_token(&state, &user)?, Some(refresh)))
}

pub async fn signup(
    State(state): State<Arc<AppState>>,
    Json(body): Json<Value>,
) -> Result<Response> {
    let email = body
        .get("email")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    let password = body.get("password").and_then(Value::as_str).unwrap_or("");
    if !email.contains('@') {
        return Err(AppError::BadRequest("Invalid email".to_string()));
    }
    if password.len() < 8 {
        return Err(AppError::BadRequest(
            "Password must be at least 8 characters".to_string(),
        ));
    }
    let password_hash = Argon2::default()
        .hash_password(password.as_bytes())
        .map_err(AppError::internal)?
        .to_string();
    let first_user = !state.db.has_users()?;
    let user_id = id("u", 15);
    let token_version = random_hex(32);
    let timestamp = now();
    let user = {
        let connection = state.db.connection()?;
        connection.execute(
            "INSERT INTO nc_users_v2 (id, email, password, firstname, lastname, display_name, roles, token_version, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)",
            params![
                user_id,
                email.to_lowercase(),
                password_hash,
                body.get("firstname").and_then(Value::as_str),
                body.get("lastname").and_then(Value::as_str),
                body.get("display_name").and_then(Value::as_str),
                if first_user { "super" } else { "org-level-creator" },
                token_version,
                timestamp
            ],
        )?;
        User::by_id(&connection, &user_id)?.expect("inserted user")
    };
    let refresh = {
        let connection = state.db.connection()?;
        issue_refresh_token(&connection, &user.id)?
    };
    Ok(token_response(issue_token(&state, &user)?, Some(refresh)))
}

pub async fn me(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let mut result = user.public_json();
    if query.contains_key("workspace_id") {
        let is_super = user
            .roles
            .as_deref()
            .unwrap_or("")
            .split(',')
            .any(|role| role == "super");
        result["workspace_roles"] = if is_super {
            json!({"workspace-level-owner": true})
        } else {
            json!({"workspace-level-inherit": true})
        };
    }
    if let Some(base_id) = query.get("base_id") {
        let role = crate::metadata::base_role(&*state.db.connection()?, base_id, &user.id)?;
        result["base_roles"] = role
            .map(|role| {
                let mut roles = serde_json::Map::new();
                roles.insert(role, Value::Bool(true));
                Value::Object(roles)
            })
            .unwrap_or(Value::Null);
    }
    Ok(Json(result))
}

pub async fn refresh(State(state): State<Arc<AppState>>, headers: HeaderMap) -> Result<Response> {
    let refresh = cookie(&headers, "refresh_token")
        .ok_or_else(|| AppError::Unauthorized("Refresh token is missing".to_string()))?;
    let user = {
        let connection = state.db.connection()?;
        let user_id: Option<String> = connection
            .query_row(
                "SELECT fk_user_id FROM nc_refresh_tokens WHERE token_hash = ?1 AND expires_at > ?2",
                params![refresh_hash(&refresh), Utc::now().to_rfc3339()],
                |row| row.get(0),
            )
            .optional()?;
        match user_id {
            Some(id) => User::by_id(&connection, &id)?,
            None => None,
        }
    }
    .ok_or_else(|| AppError::Unauthorized("Invalid refresh token".to_string()))?;
    Ok(token_response(issue_token(&state, &user)?, None))
}

pub async fn signout(State(state): State<Arc<AppState>>, headers: HeaderMap) -> Result<Response> {
    let _user = authenticate(&state, &headers)?;
    if let Some(refresh) = cookie(&headers, "refresh_token") {
        state.db.connection()?.execute(
            "DELETE FROM nc_refresh_tokens WHERE token_hash = ?1",
            [refresh_hash(&refresh)],
        )?;
    }
    let mut response = Json(json!({ "msg": "Signed out successfully" })).into_response();
    for cookie in [
        "nc_token=; Path=/api; HttpOnly; SameSite=Lax; Max-Age=0",
        "refresh_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
    ] {
        response
            .headers_mut()
            .append(header::SET_COOKIE, HeaderValue::from_static(cookie));
    }
    Ok(response)
}
