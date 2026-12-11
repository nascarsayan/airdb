use std::sync::Arc;

use axum::{
    Json,
    extract::{Path, State},
    http::HeaderMap,
};
use rusqlite::{Connection, OptionalExtension, Row, params};
use serde_json::{Map, Number, Value, json};

use crate::{
    AppState,
    app::free_plan,
    auth::authenticate,
    db::{id, now},
    error::{AppError, Result},
};

const BOOL_COLUMNS: &[&str] = &[
    "blocked",
    "deleted",
    "is_meta",
    "is_local",
    "is_snapshot",
    "auto_update",
    "enabled",
    "mm",
    "synced",
    "has_children",
    "pk",
    "pv",
    "ai",
    "rqd",
    "system",
    "readonly",
    "show",
    "is_group",
    "is_schema_readonly",
    "is_data_readonly",
];

pub fn row_json(row: &Row<'_>) -> rusqlite::Result<Value> {
    let mut object = Map::new();
    for index in 0..row.as_ref().column_count() {
        let name = row.as_ref().column_name(index)?.to_string();
        let value = match row.get_ref(index)? {
            rusqlite::types::ValueRef::Null => Value::Null,
            rusqlite::types::ValueRef::Integer(value) if BOOL_COLUMNS.contains(&name.as_str()) => {
                Value::Bool(value != 0)
            }
            rusqlite::types::ValueRef::Integer(value) => Value::Number(value.into()),
            rusqlite::types::ValueRef::Real(value) => Number::from_f64(value)
                .map(Value::Number)
                .unwrap_or(Value::Null),
            rusqlite::types::ValueRef::Text(value) => {
                Value::String(String::from_utf8_lossy(value).into_owned())
            }
            rusqlite::types::ValueRef::Blob(value) => Value::String(hex::encode(value)),
        };
        object.insert(name, value);
    }
    Ok(Value::Object(object))
}

pub(crate) fn query_rows(
    connection: &Connection,
    sql: &str,
    params: &[&dyn rusqlite::ToSql],
) -> Result<Vec<Value>> {
    let mut statement = connection.prepare(sql)?;
    let rows = statement.query_map(params, row_json)?;
    Ok(rows.collect::<rusqlite::Result<Vec<_>>>()?)
}

fn parse_meta(value: &mut Value) {
    let Some(meta) = value.get("meta").and_then(Value::as_str) else {
        return;
    };
    if let Ok(parsed) = serde_json::from_str(meta) {
        value["meta"] = parsed;
    }
}

fn page(list: Vec<Value>, page_size: Option<usize>) -> Value {
    let total = list.len();
    json!({
        "list": list,
        "pageInfo": {
            "totalRows": total,
            "page": 1,
            "pageSize": page_size.unwrap_or(total),
            "isFirstPage": true,
            "isLastPage": true
        }
    })
}

fn base_defaults(mut base: Value) -> Value {
    for key in ["password"] {
        base.as_object_mut().unwrap().remove(key);
    }
    let object = base.as_object_mut().unwrap();
    for key in [
        "managed_app_master",
        "managed_app_id",
        "managed_app_version_id",
        "is_sandbox_production",
        "is_sandbox",
        "suspended",
        "suspended_reason",
        "suspended_at",
        "suspended_by",
        "is_lane_instance",
        "has_lane_instances",
        "managed_app_surface",
    ] {
        object.entry(key).or_insert_with(|| {
            if key.starts_with("is_")
                || key.starts_with("has_")
                || key == "managed_app_master"
                || key == "suspended"
            {
                Value::Bool(false)
            } else {
                Value::Null
            }
        });
    }
    base
}

fn table_defaults(mut table: Value) -> Value {
    let object = table.as_object_mut().unwrap();
    object.remove("password");
    for key in [
        "fk_custom_url_id",
        "trash_disabled",
        "trash_retention_days",
        "fk_base_section_id",
    ] {
        object.entry(key).or_insert(Value::Null);
    }
    table
}

fn column_defaults(connection: &Connection, mut column: Value) -> Value {
    parse_meta(&mut column);
    let col_id = column["id"].as_str().unwrap_or("").to_string();
    let uidt = column["uidt"].as_str().unwrap_or("").to_string();
    let order = column["order"].clone();
    let raw_col_options = column
        .as_object_mut()
        .and_then(|obj| obj.remove("col_options"));
    let mut col_options = raw_col_options
        .as_ref()
        .and_then(Value::as_str)
        .and_then(|text| serde_json::from_str::<Value>(text).ok());

    if matches!(uidt.as_str(), "LinkToAnotherRecord" | "Links") {
        if let Ok(Some(rel)) = connection
            .query_row(
                "SELECT id, fk_column_id, fk_related_model_id, relation_type, direction, fk_relation_column_id, fk_parent_model_id, fk_child_model_id, junction_table FROM nc_col_relations_v2 WHERE fk_column_id = ?1",
                [&col_id],
                row_json,
            )
            .optional()
        {
            let rel_type = rel["relation_type"].as_str().unwrap_or("hm");
            let direction = rel["direction"].as_str().unwrap_or("parent");
            let (parent_col_id, child_col_id) = if direction == "parent" {
                (col_id.clone(), rel["fk_relation_column_id"].as_str().unwrap_or("").to_string())
            } else {
                (rel["fk_relation_column_id"].as_str().unwrap_or("").to_string(), col_id.clone())
            };
            col_options = Some(json!({
                "id": rel["id"],
                "virtual": true,
                "ref_db_alias": null,
                "type": rel_type,
                "db_type": null,
                "fk_column_id": col_id,
                "fk_related_model_id": rel["fk_related_model_id"],
                "fk_child_column_id": child_col_id,
                "fk_parent_column_id": parent_col_id,
                "fk_mm_model_id": null,
                "fk_mm_child_column_id": null,
                "fk_mm_parent_column_id": null,
                "ur": "NO ACTION",
                "dr": "NO ACTION",
                "fk_index_name": null
            }));
        }
    } else if uidt == "Lookup" {
        if let Ok(Some(lk)) = connection
            .query_row(
                "SELECT * FROM nc_col_lookup_v2 WHERE fk_column_id = ?1",
                [&col_id],
                row_json,
            )
            .optional()
        {
            col_options = Some(json!({
                "id": lk["id"],
                "fk_column_id": lk["fk_column_id"],
                "fk_relation_column_id": lk["fk_relation_column_id"],
                "fk_lookup_column_id": lk["fk_lookup_column_id"],
                "deleted": null,
                "base_id": lk["base_id"],
                "fk_workspace_id": lk["fk_workspace_id"],
                "created_at": lk["created_at"],
                "updated_at": lk["updated_at"],
                "error": null
            }));
        }
    } else if uidt == "Rollup" {
        if let Ok(Some(rl)) = connection
            .query_row(
                "SELECT * FROM nc_col_rollup_v2 WHERE fk_column_id = ?1",
                [&col_id],
                row_json,
            )
            .optional()
        {
            col_options = Some(json!({
                "id": rl["id"],
                "fk_column_id": rl["fk_column_id"],
                "fk_relation_column_id": rl["fk_relation_column_id"],
                "fk_rollup_column_id": rl["fk_rollup_column_id"],
                "rollup_function": rl["rollup_function"],
                "deleted": null,
                "base_id": rl["base_id"],
                "fk_workspace_id": rl["fk_workspace_id"],
                "created_at": rl["created_at"],
                "updated_at": rl["updated_at"],
                "error": null,
                "rollup_formula": null,
                "parsed_tree": null
            }));
        }
    }

    let object = column.as_object_mut().unwrap();
    for key in [
        "np",
        "ns",
        "clen",
        "cop",
        "un",
        "ct",
        "unique",
        "cc",
        "csn",
        "dtxp",
        "dtxs",
        "au",
        "validate",
        "virtual",
        "deleted",
        "description",
        "custom_index_name",
        "internal_meta",
    ] {
        object.entry(key).or_insert(Value::Null);
    }
    object.insert("colOptions".into(), col_options.unwrap_or(Value::Null));
    object.entry("dtx").or_insert_with(|| json!("specificType"));
    object.entry("meta").or_insert_with(|| json!({}));
    if let Some(meta) = object.get_mut("meta").and_then(Value::as_object_mut) {
        meta.entry("defaultViewColOrder").or_insert(order);
        meta.entry("defaultViewColVisibility")
            .or_insert(Value::Bool(true));
    }
    column
}

fn view_defaults(mut view: Value, table: &Value) -> Value {
    parse_meta(&mut view);
    let object = view.as_object_mut().unwrap();
    object.insert("ptn".into(), table["table_name"].clone());
    object.insert("_ptn".into(), table["title"].clone());
    object.insert("ptype".into(), json!("table"));
    object.insert("tn".into(), table["title"].clone());
    object.insert("_tn".into(), table["title"].clone());
    object.insert("table_meta".into(), table["meta"].clone());
    for (key, value) in [
        ("is_default", Value::Null),
        ("show_system_fields", Value::Null),
        ("show", Value::Bool(true)),
        ("description", Value::Null),
        ("created_by", Value::Null),
        ("owned_by", Value::Null),
        ("expanded_record_mode", json!("field")),
        ("allow_sync", Value::Bool(false)),
    ] {
        object.entry(key).or_insert(value);
    }
    object.entry("disabled").or_insert_with(|| {
        json!({
            "owner": false, "creator": false, "viewer": false,
            "editor": false, "commenter": false, "guest": false
        })
    });
    let nested_view = if object.get("type").and_then(Value::as_i64) == Some(3) {
        json!({
            "fk_view_id": object.get("id").cloned().unwrap_or(Value::Null),
            "source_id": object.get("source_id").cloned().unwrap_or(Value::Null),
            "base_id": object.get("base_id").cloned().unwrap_or(Value::Null),
            "uuid": null,
            "meta": null,
            "row_height": null,
            "fk_workspace_id": object.get("fk_workspace_id").cloned().unwrap_or(Value::Null),
            "created_at": object.get("created_at").cloned().unwrap_or(Value::Null),
            "updated_at": object.get("updated_at").cloned().unwrap_or(Value::Null)
        })
    } else {
        json!({})
    };
    object.entry("view").or_insert(nested_view);
    view
}

pub fn base_value(connection: &Connection, base_id: &str, enriched: bool) -> Result<Value> {
    let mut base = connection
        .query_row(
            "SELECT * FROM nc_bases_v2 WHERE id = ?1 AND deleted = 0",
            [base_id],
            row_json,
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Base not found".to_string()))?;
    if enriched {
        parse_meta(&mut base);
        base["project_role"] = json!("owner");
        base["roles_stamped"] = json!(true);
        base["has_published_interface"] = json!(false);
        base["published_interface_count"] = json!(0);
        base["live_app_id"] = Value::Null;
    }
    Ok(base_defaults(base))
}

pub fn bases_value(
    connection: &Connection,
    workspace_id: Option<&str>,
    enriched: bool,
    user_id: Option<&str>,
) -> Result<Vec<Value>> {
    let mut bases = query_rows(
        connection,
        "SELECT b.* FROM nc_bases_v2 b WHERE b.deleted = 0 AND (?1 IS NULL OR b.fk_workspace_id = ?1) AND (?2 IS NULL OR EXISTS(SELECT 1 FROM nc_base_users_v2 bu WHERE bu.base_id = b.id AND bu.fk_user_id = ?2)) ORDER BY b.\"order\", b.created_at",
        &[&workspace_id, &user_id],
    )?;
    for base in &mut bases {
        if enriched {
            parse_meta(base);
            base["project_role"] = json!("owner");
            base["roles_stamped"] = json!(true);
            base["has_published_interface"] = json!(false);
            base["published_interface_count"] = json!(0);
            base["live_app_id"] = Value::Null;
        }
        *base = base_defaults(base.take());
    }
    Ok(bases)
}

pub fn base_role(connection: &Connection, base_id: &str, user_id: &str) -> Result<Option<String>> {
    Ok(connection
        .query_row(
            "SELECT roles FROM nc_base_users_v2 WHERE base_id = ?1 AND fk_user_id = ?2",
            params![base_id, user_id],
            |row| row.get(0),
        )
        .optional()?)
}

pub(crate) fn require_base_role(
    connection: &Connection,
    base_id: &str,
    user_id: &str,
) -> Result<()> {
    if base_role(connection, base_id, user_id)?.is_none() {
        return Err(AppError::Forbidden("Not allowed".into()));
    }
    Ok(())
}

pub(crate) fn require_table_role(
    connection: &Connection,
    table_id: &str,
    user_id: &str,
) -> Result<()> {
    let base_id: String = connection
        .query_row(
            "SELECT base_id FROM nc_models_v2 WHERE id = ?1",
            [table_id],
            |row| row.get(0),
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Table not found".into()))?;
    require_base_role(connection, &base_id, user_id)
}

pub(crate) fn require_view_role(
    connection: &Connection,
    view_id: &str,
    user_id: &str,
) -> Result<()> {
    let base_id: String = connection
        .query_row(
            "SELECT base_id FROM nc_views_v2 WHERE id = ?1",
            [view_id],
            |row| row.get(0),
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("View not found".into()))?;
    require_base_role(connection, &base_id, user_id)
}

pub async fn bases_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    Ok(Json(page(
        bases_value(&connection, None, false, Some(&user.id))?,
        None,
    )))
}

pub async fn workspace_bases(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(workspace_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    Ok(Json(page(
        bases_value(&connection, Some(&workspace_id), true, Some(&user.id))?,
        Some(25),
    )))
}

fn sources_value(connection: &Connection, base_id: &str) -> Result<Vec<Value>> {
    let mut sources = query_rows(
        connection,
        "SELECT id, base_id, alias, is_meta, is_local, is_schema_readonly, is_data_readonly, fk_workspace_id, created_at, updated_at FROM nc_sources_v2 WHERE base_id = ?1",
        &[&base_id],
    )?;
    for source in &mut sources {
        source["enabled"] = Value::Bool(true);
        source["type"] = json!("pg");
    }
    Ok(sources)
}

pub async fn base_get(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(base_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_base_role(&connection, &base_id, &user.id)?;
    let mut base = base_value(&connection, &base_id, true)?;
    base["sources"] = Value::Array(sources_value(&connection, &base_id)?);
    Ok(Json(base))
}

pub async fn base_create(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let title = body
        .get("title")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    if title.is_empty() {
        return Err(AppError::BadRequest("Base title is required".to_string()));
    }
    let default_workspace = state.db.default_workspace_id()?;
    let workspace_id = body
        .get("fk_workspace_id")
        .and_then(Value::as_str)
        .unwrap_or(&default_workspace);
    let base_id = id("p", 15);
    let source_id = id("b", 15);
    let timestamp = now();
    let meta = body
        .get("meta")
        .cloned()
        .unwrap_or_else(|| json!({"iconColor": "#36BFFF"}));
    let mut connection = state.db.connection()?;
    let transaction = connection.transaction()?;
    let order: f64 = transaction.query_row(
        "SELECT COALESCE(MAX(\"order\"), 0) + 1 FROM nc_bases_v2 WHERE fk_workspace_id = ?1",
        [workspace_id],
        |row| row.get(0),
    )?;
    transaction.execute(
        "INSERT INTO nc_bases_v2 (id, title, description, meta, \"order\", fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7)",
        params![base_id, title, body.get("description").and_then(Value::as_str), meta.to_string(), order, workspace_id, timestamp],
    )?;
    transaction.execute(
        "INSERT INTO nc_sources_v2 (id, base_id, alias, fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, 'Local', ?3, ?4, ?4)",
        params![source_id, base_id, workspace_id, timestamp],
    )?;
    transaction.execute(
        "INSERT INTO nc_base_users_v2 (base_id, fk_user_id, roles, fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, 'owner', ?3, ?4, ?4)",
        params![base_id, user.id, workspace_id, timestamp],
    )?;
    transaction.commit()?;
    drop(connection);
    let connection = state.db.connection()?;
    Ok(Json(base_value(&connection, &base_id, true)?))
}

pub async fn base_update(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(base_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_base_role(&connection, &base_id, &user.id)?;
    let current = base_value(&connection, &base_id, false)?;
    let title = body
        .get("title")
        .and_then(Value::as_str)
        .unwrap_or_else(|| current["title"].as_str().unwrap());
    let description = body
        .get("description")
        .cloned()
        .unwrap_or_else(|| current["description"].clone());
    let meta = body
        .get("meta")
        .cloned()
        .unwrap_or_else(|| current["meta"].clone());
    connection.execute(
        "UPDATE nc_bases_v2 SET title = ?2, description = ?3, meta = ?4, updated_at = ?5 WHERE id = ?1",
        params![base_id, title, description.as_str(), meta.to_string(), now()],
    )?;
    Ok(Json(base_value(&connection, &base_id, true)?))
}

pub async fn base_delete(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(base_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_base_role(&connection, &base_id, &user.id)?;
    let changed = connection.execute(
        "UPDATE nc_bases_v2 SET deleted = 1, updated_at = ?2 WHERE id = ?1 AND deleted = 0",
        params![base_id, now()],
    )?;
    if changed == 0 {
        return Err(AppError::NotFound("Base not found".to_string()));
    }
    Ok(Json(Value::Bool(true)))
}

pub async fn sources_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(base_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_base_role(&connection, &base_id, &user.id)?;
    Ok(Json(page(sources_value(&connection, &base_id)?, None)))
}

pub fn table_value(connection: &Connection, table_id: &str) -> Result<Value> {
    let mut table = connection
        .query_row(
            "SELECT * FROM nc_models_v2 WHERE id = ?1 AND COALESCE(deleted, 0) = 0",
            [table_id],
            row_json,
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Table not found".to_string()))?;
    table = table_defaults(table);
    let views = views_for_table(connection, &table)?;
    let columns = query_rows(
        connection,
        "SELECT * FROM nc_columns_v2 WHERE fk_model_id = ?1 ORDER BY \"order\", created_at",
        &[&table_id],
    )?;
    table["views"] = Value::Array(views);
    table["columns"] = Value::Array(
        columns
            .into_iter()
            .map(|c| column_defaults(connection, c))
            .collect(),
    );
    Ok(table)
}

pub fn tables_value(
    connection: &Connection,
    base_id: &str,
    source_id: Option<&str>,
) -> Result<Vec<Value>> {
    let mut tables = if let Some(source_id) = source_id {
        query_rows(
            connection,
            "SELECT * FROM nc_models_v2 WHERE base_id = ?1 AND source_id = ?2 AND COALESCE(deleted, 0) = 0 ORDER BY \"order\", created_at",
            &[&base_id, &source_id],
        )?
    } else {
        query_rows(
            connection,
            "SELECT * FROM nc_models_v2 WHERE base_id = ?1 AND COALESCE(deleted, 0) = 0 ORDER BY \"order\", created_at",
            &[&base_id],
        )?
    };
    for table in &mut tables {
        *table = table_defaults(table.take());
    }
    Ok(tables)
}

pub async fn tables_list_base(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(base_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_base_role(&connection, &base_id, &user.id)?;
    Ok(Json(page(tables_value(&connection, &base_id, None)?, None)))
}

pub async fn tables_list_source(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((base_id, source_id)): Path<(String, String)>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_base_role(&connection, &base_id, &user.id)?;
    Ok(Json(page(
        tables_value(&connection, &base_id, Some(&source_id))?,
        None,
    )))
}

pub async fn table_get(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(table_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_table_role(&connection, &table_id, &user.id)?;
    Ok(Json(table_value(&connection, &table_id)?))
}

fn quote_identifier(identifier: &str) -> String {
    format!("\"{}\"", identifier.replace('"', "\"\""))
}

fn sql_type(uidt: &str) -> &'static str {
    match uidt {
        "ID" | "Number" | "AutoNumber" => "INTEGER",
        "Decimal" | "Currency" | "Percent" | "Rating" | "Order" => "REAL",
        "Checkbox" | "Deleted" => "INTEGER",
        "Formula" | "Rollup" | "Lookup" | "LinkToAnotherRecord" | "Links" => "",
        _ => "TEXT",
    }
}

fn normalize_select_options(
    col_options: Option<&Value>,
    column_id: &str,
    base_id: &str,
    workspace_id: &str,
) -> Option<String> {
    let raw = col_options?;
    if raw.is_null() {
        return None;
    }
    let palette = [
        "#cfdafe", "#d0f1fd", "#c2f5e9", "#d1f7c4", "#ffeab6",
        "#fee2d5", "#ffdce5", "#ffdaf6", "#ede2fe", "#eeeeee",
    ];
    if let Some(options) = raw.get("options").and_then(Value::as_array) {
        let normalized: Vec<Value> = options
            .iter()
            .enumerate()
            .map(|(idx, opt)| {
                let title = opt
                    .get("title")
                    .and_then(Value::as_str)
                    .or_else(|| opt.as_str())
                    .unwrap_or("");
                let color = opt
                    .get("color")
                    .and_then(Value::as_str)
                    .unwrap_or(palette[idx % palette.len()]);
                let opt_id = opt
                    .get("id")
                    .and_then(Value::as_str)
                    .map(str::to_string)
                    .unwrap_or_else(|| id("s", 15));
                json!({
                    "id": opt_id,
                    "fk_column_id": column_id,
                    "title": title,
                    "color": color,
                    "order": (idx + 1) as i64,
                    "base_id": base_id,
                    "fk_workspace_id": workspace_id
                })
            })
            .collect();
        return Some(json!({ "options": normalized }).to_string());
    }
    Some(raw.to_string())
}

fn unique_physical_column_name(
    existing_lower: &mut std::collections::HashSet<String>,
    desired: &str,
) -> String {
    let base = desired.trim();
    let candidate = if base.is_empty() { "col" } else { base };
    if !existing_lower.contains(&candidate.to_lowercase()) {
        existing_lower.insert(candidate.to_lowercase());
        return candidate.to_string();
    }
    for n in 1..1000 {
        let next = format!("{candidate}_{n}");
        if !existing_lower.contains(&next.to_lowercase()) {
            existing_lower.insert(next.to_lowercase());
            return next;
        }
    }
    let fallback = id("col_", 8);
    existing_lower.insert(fallback.to_lowercase());
    fallback
}

fn insert_column(
    connection: &Connection,
    table_id: &str,
    base_id: &str,
    source_id: &str,
    workspace_id: &str,
    column: &Value,
    order: f64,
    timestamp: &str,
) -> Result<String> {
    let column_id = id("c", 15);
    let title = column
        .get("title")
        .and_then(Value::as_str)
        .unwrap_or("Title");
    let column_name = column
        .get("column_name")
        .and_then(Value::as_str)
        .unwrap_or(title);
    let uidt = column
        .get("uidt")
        .and_then(Value::as_str)
        .unwrap_or("SingleLineText");
    let dt = sql_type(uidt);
    let meta = column.get("meta").cloned().unwrap_or_else(|| json!({}));
    let col_options = normalize_select_options(
        column.get("colOptions"),
        &column_id,
        base_id,
        workspace_id,
    );
    connection.execute(
        "INSERT INTO nc_columns_v2 (id, base_id, source_id, fk_model_id, column_name, title, uidt, dt, pk, pv, ai, rqd, system, \"order\", meta, col_options, fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?18)",
        params![column_id, base_id, source_id, table_id, column_name, title, uidt, dt,
            column.get("pk").and_then(Value::as_bool).unwrap_or(false),
            column.get("pv").and_then(Value::as_bool),
            column.get("ai").and_then(Value::as_bool).unwrap_or(false),
            column.get("rqd").and_then(Value::as_bool).unwrap_or(false),
            column.get("system").and_then(Value::as_bool).unwrap_or(false),
            order, meta.to_string(), col_options, workspace_id, timestamp],
    )?;
    Ok(column_id)
}

async fn table_create_impl(
    state: Arc<AppState>,
    headers: HeaderMap,
    base_id: String,
    source_override: Option<String>,
    body: Value,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let title = body
        .get("title")
        .and_then(Value::as_str)
        .unwrap_or("")
        .trim();
    if title.is_empty() {
        return Err(AppError::BadRequest("Table title is required".to_string()));
    }
    let table_id = id("m", 15);
    let view_id = id("v", 15);
    let physical_name = format!("nc_{table_id}");
    let timestamp = now();
    let mut connection = state.db.connection()?;
    require_base_role(&connection, &base_id, &user.id)?;
    let (source_id, workspace_id): (String, String) = connection.query_row(
        "SELECT id, fk_workspace_id FROM nc_sources_v2 WHERE base_id = ?1 ORDER BY created_at LIMIT 1",
        [&base_id], |row| Ok((row.get(0)?, row.get(1)?)),
    )?;
    let source_id = source_override.unwrap_or(source_id);
    let transaction = connection.transaction()?;
    let order: f64 = transaction.query_row(
        "SELECT COALESCE(MAX(\"order\"), 0) + 1 FROM nc_models_v2 WHERE base_id = ?1",
        [&base_id],
        |row| row.get(0),
    )?;
    transaction.execute(
        "INSERT INTO nc_models_v2 (id, base_id, source_id, table_name, title, \"order\", fk_workspace_id, created_by, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?9)",
        params![table_id, base_id, source_id, physical_name, title, order, workspace_id, user.id, timestamp],
    )?;
    transaction.execute_batch(&format!(
        "CREATE TABLE {} (\"id\" INTEGER PRIMARY KEY AUTOINCREMENT, \"created_at\" TEXT, \"updated_at\" TEXT, \"created_by\" TEXT, \"updated_by\" TEXT, \"nc_order\" REAL, \"__nc_deleted\" INTEGER DEFAULT 0, \"nc_row_meta\" TEXT);",
        quote_identifier(&physical_name)
    ))?;

    let system_columns = json!([
        {"title":"Id","column_name":"id","uidt":"ID","pk":true,"ai":true,"rqd":true},
        {"title":"CreatedAt","column_name":"created_at","uidt":"CreatedTime","system":true},
        {"title":"UpdatedAt","column_name":"updated_at","uidt":"LastModifiedTime","system":true},
        {"title":"nc_created_by","column_name":"created_by","uidt":"CreatedBy","system":true},
        {"title":"nc_updated_by","column_name":"updated_by","uidt":"LastModifiedBy","system":true},
        {"title":"nc_order","column_name":"nc_order","uidt":"Order","system":true},
        {"title":"__nc_deleted","column_name":"__nc_deleted","uidt":"Deleted","system":true},
        {"title":"nc_row_meta","column_name":"nc_row_meta","uidt":"Meta","system":true}
    ]);
    let mut column_ids = Vec::new();
    for (index, column) in system_columns.as_array().unwrap().iter().enumerate() {
        column_ids.push(insert_column(
            &transaction,
            &table_id,
            &base_id,
            &source_id,
            &workspace_id,
            column,
            (index + 1) as f64,
            &timestamp,
        )?);
    }
    let mut existing_col_names: std::collections::HashSet<String> = [
        "id",
        "created_at",
        "updated_at",
        "created_by",
        "updated_by",
        "nc_order",
        "__nc_deleted",
        "nc_row_meta",
    ]
    .into_iter()
    .map(String::from)
    .collect();
    let empty = vec![json!({"title":"Title","uidt":"SingleLineText","pv":true})];
    let custom_columns = body
        .get("columns")
        .and_then(Value::as_array)
        .unwrap_or(&empty);
    for (index, column) in custom_columns.iter().enumerate() {
        let desired_name = column
            .get("column_name")
            .and_then(Value::as_str)
            .or_else(|| column.get("title").and_then(Value::as_str))
            .unwrap_or("Title");
        let name = unique_physical_column_name(&mut existing_col_names, desired_name);
        let uidt = column
            .get("uidt")
            .and_then(Value::as_str)
            .unwrap_or("SingleLineText");
        let dt = sql_type(uidt);
        if !dt.is_empty() {
            transaction.execute(
                &format!(
                    "ALTER TABLE {} ADD COLUMN {} {dt}",
                    quote_identifier(&physical_name),
                    quote_identifier(&name)
                ),
                [],
            )?;
        }
        let mut col_with_name = column.clone();
        if let Some(obj) = col_with_name.as_object_mut() {
            obj.insert("column_name".into(), json!(name));
        }
        column_ids.push(insert_column(
            &transaction,
            &table_id,
            &base_id,
            &source_id,
            &workspace_id,
            &col_with_name,
            (index + 9) as f64,
            &timestamp,
        )?);
    }
    transaction.execute(
        "INSERT INTO nc_views_v2 (id, base_id, source_id, fk_model_id, title, type, \"order\", meta, fk_workspace_id, created_by, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, 3, 1, '{}', ?6, ?7, ?8, ?8)",
        params![view_id, base_id, source_id, table_id, title, workspace_id, user.id, timestamp],
    )?;
    for (index, column_id) in column_ids.iter().enumerate() {
        transaction.execute(
            "INSERT INTO nc_view_columns_v2 (id, base_id, source_id, fk_view_id, fk_column_id, show, \"order\", fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7, ?8, ?8)",
            params![id("vc", 14), base_id, source_id, view_id, column_id, (index + 1) as f64, workspace_id, timestamp],
        )?;
    }
    transaction.commit()?;
    drop(connection);
    let connection = state.db.connection()?;
    Ok(Json(table_value(&connection, &table_id)?))
}

pub async fn table_create_base(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(base_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    table_create_impl(state, headers, base_id, None, body).await
}

pub async fn table_create_source(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((base_id, source_id)): Path<(String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    table_create_impl(state, headers, base_id, Some(source_id), body).await
}

pub async fn table_update(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(table_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_table_role(&connection, &table_id, &user.id)?;
    let current = table_value(&connection, &table_id)?;
    let title = body
        .get("title")
        .and_then(Value::as_str)
        .unwrap_or_else(|| current["title"].as_str().unwrap());
    let description = body
        .get("description")
        .cloned()
        .unwrap_or_else(|| current["description"].clone());
    let changed = connection.execute(
        "UPDATE nc_models_v2 SET title = ?2, description = ?3, updated_at = ?4 WHERE id = ?1",
        params![table_id, title, description.as_str(), now()],
    )?;
    if changed == 0 {
        return Err(AppError::NotFound("Table not found".into()));
    }
    Ok(Json(
        json!({ "msg": "The table has been updated successfully" }),
    ))
}

pub async fn table_delete(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(table_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_table_role(&connection, &table_id, &user.id)?;
    let changed = connection.execute(
        "UPDATE nc_models_v2 SET deleted = 1, updated_at = ?2 WHERE id = ?1 AND COALESCE(deleted, 0) = 0",
        params![table_id, now()],
    )?;
    if changed == 0 {
        return Err(AppError::NotFound("Table not found".into()));
    }
    Ok(Json(Value::Bool(true)))
}

pub fn views_for_table(connection: &Connection, table: &Value) -> Result<Vec<Value>> {
    let table_id = table["id"].as_str().unwrap();
    let views = query_rows(
        connection,
        "SELECT * FROM nc_views_v2 WHERE fk_model_id = ?1 ORDER BY \"order\", created_at",
        &[&table_id],
    )?;
    Ok(views
        .into_iter()
        .map(|view| view_defaults(view, table))
        .collect())
}

pub async fn views_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(table_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_table_role(&connection, &table_id, &user.id)?;
    let table = table_value(&connection, &table_id)?;
    Ok(Json(page(views_for_table(&connection, &table)?, None)))
}

pub async fn view_columns_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(view_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_view_role(&connection, &view_id, &user.id)?;
    Ok(Json(page(
        query_rows(
            &connection,
            "SELECT vc.*, c.title, c.column_name, c.uidt, c.dt, c.system FROM nc_view_columns_v2 vc JOIN nc_columns_v2 c ON c.id = vc.fk_column_id WHERE vc.fk_view_id = ?1 ORDER BY vc.\"order\"",
            &[&view_id],
        )?,
        None,
    )))
}

pub async fn filters_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(view_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_view_role(&connection, &view_id, &user.id)?;
    Ok(Json(page(
        query_rows(
            &connection,
            "SELECT * FROM nc_filter_exp_v2 WHERE fk_view_id = ?1 ORDER BY \"order\"",
            &[&view_id],
        )?,
        None,
    )))
}

pub async fn sorts_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(view_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_view_role(&connection, &view_id, &user.id)?;
    Ok(Json(page(
        query_rows(
            &connection,
            "SELECT * FROM nc_sort_v2 WHERE fk_view_id = ?1 ORDER BY \"order\"",
            &[&view_id],
        )?,
        None,
    )))
}

fn workspace_value(connection: &Connection, workspace_id: &str, user_id: &str) -> Result<Value> {
    let mut workspace = connection
        .query_row(
            "SELECT * FROM workspace WHERE id = ?1",
            [workspace_id],
            row_json,
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Workspace not found".into()))?;
    if workspace["meta"].as_str() == Some("{}") {
        workspace["meta"] = Value::Null;
    } else {
        parse_meta(&mut workspace);
    }
    for (key, value) in [
        ("description", Value::Null),
        ("deleted", json!(false)),
        ("deleted_at", Value::Null),
        ("order", Value::Null),
        ("status", json!(1)),
        ("message", Value::Null),
        ("plan", json!("free")),
        ("infra_meta", Value::Null),
        ("fk_org_id", Value::Null),
        ("stripe_customer_id", Value::Null),
        ("loyal", json!(false)),
        ("loyalty_discount_used", json!(false)),
        ("suspended", json!(false)),
    ] {
        workspace
            .as_object_mut()
            .unwrap()
            .entry(key)
            .or_insert(value);
    }
    workspace["fk_user_id"] = json!(user_id);
    workspace["roles"] = json!("workspace-level-owner");
    Ok(workspace)
}

pub async fn workspaces_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let workspace_id = state.db.default_workspace_id()?;
    let connection = state.db.connection()?;
    let workspace = workspace_value(&connection, &workspace_id, &user.id)?;
    Ok(Json(page(vec![workspace], Some(25))))
}

pub async fn workspace_get(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(workspace_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    let mut workspace = workspace_value(&connection, &workspace_id, &user.id)?;
    workspace["payment"] = json!({
        "plan": { "title": "Free", "description": "Free plan", "meta": free_plan(), "free": false, "descriptions": [] },
        "subscription": null, "addons": []
    });
    workspace["stats"] = json!({"limit_editor": 1, "limit_commenter": 0, "row_count": null});
    workspace["integrations"] = json!([]);
    workspace["data_reflection_enabled"] = json!(false);
    let user_count: i64 =
        connection.query_row("SELECT COUNT(*) FROM nc_users_v2", [], |row| row.get(0))?;
    Ok(Json(
        json!({"workspace": workspace, "workspaceUserCount": user_count, "workspaceOwnerCount": 1}),
    ))
}

pub async fn base_users(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(base_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    require_base_role(&connection, &base_id, &user.id)?;
    let mut users = query_rows(
        &connection,
        "SELECT u.id, u.email, u.display_name, u.id AS fk_user_id, u.roles AS main_roles, u.meta, bu.created_at, bu.updated_at, bu.base_id, bu.roles, bu.fk_workspace_id AS workspace_id FROM nc_base_users_v2 bu JOIN nc_users_v2 u ON u.id = bu.fk_user_id WHERE bu.base_id = ?1 ORDER BY bu.created_at",
        &[&base_id],
    )?;
    for member in &mut users {
        let main_roles = member["main_roles"].as_str().unwrap_or("");
        member["workspace_roles"] = if main_roles.split(',').any(|role| role == "super") {
            json!("workspace-level-owner")
        } else {
            json!("workspace-level-inherit")
        };
        member["deleted"] = json!(false);
        member["workspace_team_roles"] = Value::Null;
        member["base_team_roles"] = Value::Null;
    }
    Ok(Json(json!({ "users": page(users, Some(25)) })))
}

pub async fn workspace_users(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(workspace_id): Path<String>,
) -> Result<Json<Value>> {
    authenticate(&state, &headers)?;
    let mut users = query_rows(
        &*state.db.connection()?,
        "SELECT id, email, display_name, roles AS main_roles, meta, created_at, updated_at FROM nc_users_v2 ORDER BY created_at",
        &[],
    )?;
    for member in &mut users {
        let user_id = member["id"].clone();
        let main_roles = member["main_roles"].as_str().unwrap_or("").to_string();
        member["fk_user_id"] = user_id;
        member["fk_workspace_id"] = json!(workspace_id);
        member["roles"] = if main_roles.split(',').any(|role| role == "super") {
            json!("workspace-level-owner")
        } else {
            json!("workspace-level-inherit")
        };
        for (key, value) in [
            ("invite_accepted", json!(false)),
            ("deleted", json!(false)),
            ("deleted_at", Value::Null),
            ("order", json!(1)),
            ("invited_by", Value::Null),
            ("scim_external_id", Value::Null),
            ("scim_managed", json!(false)),
            ("scim_user_name", Value::Null),
            ("scim_meta", Value::Null),
            ("invite_pending", json!(false)),
        ] {
            member.as_object_mut().unwrap().insert(key.into(), value);
        }
    }
    Ok(Json(page(users, Some(25))))
}

pub fn base_list_all(connection: &Connection, user_id: &str) -> Result<Value> {
    let workspace_id: String = connection.query_row(
        "SELECT value FROM nc_store WHERE key = 'default_workspace_id'",
        [],
        |row| row.get(0),
    )?;
    let workspace = workspace_value(connection, &workspace_id, user_id)?;
    let bases = bases_value(connection, Some(&workspace_id), true, Some(user_id))?.into_iter().map(|base| json!({
        "id": base["id"], "title": base["title"], "meta": base["meta"],
        "role": "owner", "order": base["order"], "managed_app_master": false, "managed_app_id": null
    })).collect::<Vec<_>>();
    Ok(json!({"workspaces": [{
        "id": workspace["id"], "title": workspace["title"], "meta": workspace["meta"],
        "plan_title": null, "bases": bases
    }]}))
}

fn attach_column_to_views(
    connection: &Connection,
    table_id: &str,
    base_id: &str,
    source_id: &str,
    workspace_id: &str,
    column_id: &str,
    timestamp: &str,
) -> Result<()> {
    let view_ids: Vec<String> = {
        let mut stmt = connection.prepare("SELECT id FROM nc_views_v2 WHERE fk_model_id = ?1")?;
        let rows = stmt.query_map([table_id], |row| row.get(0))?;
        rows.collect::<rusqlite::Result<Vec<_>>>()?
    };
    for view_id in view_ids {
        let next_order: f64 = connection.query_row(
            "SELECT COALESCE(MAX(\"order\"), 0) + 1 FROM nc_view_columns_v2 WHERE fk_view_id = ?1",
            [&view_id],
            |row| row.get(0),
        )?;
        connection.execute(
            "INSERT INTO nc_view_columns_v2 (id, base_id, source_id, fk_view_id, fk_column_id, show, \"order\", fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7, ?8, ?8)",
            params![id("vc", 14), base_id, source_id, view_id, column_id, next_order, workspace_id, timestamp],
        )?;
    }
    Ok(())
}

fn next_column_order(connection: &Connection, table_id: &str) -> Result<f64> {
    Ok(connection.query_row(
        "SELECT COALESCE(MAX(\"order\"), 0) + 1 FROM nc_columns_v2 WHERE fk_model_id = ?1",
        [table_id],
        |row| row.get(0),
    )?)
}

pub async fn column_create(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(table_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let mut connection = state.db.connection()?;
    require_table_role(&connection, &table_id, &user.id)?;

    let (base_id, source_id, workspace_id, physical_name, table_title): (
        String,
        String,
        String,
        String,
        String,
    ) = connection
        .query_row(
            "SELECT base_id, source_id, fk_workspace_id, table_name, title FROM nc_models_v2 WHERE id = ?1 AND COALESCE(deleted, 0) = 0",
            [&table_id],
            |row| Ok((row.get(0)?, row.get(1)?, row.get(2)?, row.get(3)?, row.get(4)?)),
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Table not found".into()))?;

    let uidt = body
        .get("uidt")
        .and_then(Value::as_str)
        .unwrap_or("SingleLineText");
    let title = body
        .get("title")
        .and_then(Value::as_str)
        .unwrap_or("Column")
        .trim();
    if title.is_empty() {
        return Err(AppError::BadRequest("Column title is required".into()));
    }
    let timestamp = now();
    let transaction = connection.transaction()?;

    match uidt {
        "LinkToAnotherRecord" | "Links" => {
            let child_id = body
                .get("childId")
                .and_then(Value::as_str)
                .ok_or_else(|| AppError::BadRequest("childId is required for Link column".into()))?;
            let link_type = body.get("type").and_then(Value::as_str).unwrap_or("hm");
            let child_exists: bool = transaction
                .query_row(
                    "SELECT EXISTS(SELECT 1 FROM nc_models_v2 WHERE id = ?1 AND COALESCE(deleted, 0) = 0)",
                    [child_id],
                    |row| row.get::<_, i64>(0),
                )?
                != 0;
            if !child_exists {
                return Err(AppError::NotFound("Related table not found".into()));
            }

            let (src_type, src_dir, dst_type, dst_dir, parent_model, child_model) = match link_type
            {
                "bt" => ("bt", "child", "hm", "parent", child_id, table_id.as_str()),
                "mm" => ("mm", "parent", "mm", "child", table_id.as_str(), child_id),
                _ => ("hm", "parent", "bt", "child", table_id.as_str(), child_id),
            };

            let rel_token = id("r", 12);
            let junction_table = format!("nc_rel_{rel_token}");
            transaction.execute_batch(&format!(
                "CREATE TABLE IF NOT EXISTS {} (\"parent_id\" INTEGER NOT NULL, \"child_id\" INTEGER NOT NULL, PRIMARY KEY (\"parent_id\", \"child_id\")); CREATE INDEX IF NOT EXISTS {} ON {} (\"child_id\");",
                quote_identifier(&junction_table),
                quote_identifier(&format!("idx_{rel_token}_child")),
                quote_identifier(&junction_table)
            ))?;

            let (src_col_id, dst_col_id) = if child_id == table_id {
                let sym_title = format!("{title}_Related");
                let dst_order = next_column_order(&transaction, child_id)?;
                let dst_col = json!({
                    "title": sym_title,
                    "column_name": sym_title,
                    "uidt": "LinkToAnotherRecord",
                    "meta": {}
                });
                let dst_col_id = insert_column(
                    &transaction,
                    child_id,
                    &base_id,
                    &source_id,
                    &workspace_id,
                    &dst_col,
                    dst_order,
                    &timestamp,
                )?;
                attach_column_to_views(
                    &transaction,
                    child_id,
                    &base_id,
                    &source_id,
                    &workspace_id,
                    &dst_col_id,
                    &timestamp,
                )?;
                let src_order = next_column_order(&transaction, &table_id)?;
                let src_col = json!({
                    "title": title,
                    "column_name": title,
                    "uidt": "LinkToAnotherRecord",
                    "meta": body.get("meta").cloned().unwrap_or_else(|| json!({}))
                });
                let src_col_id = insert_column(
                    &transaction,
                    &table_id,
                    &base_id,
                    &source_id,
                    &workspace_id,
                    &src_col,
                    src_order,
                    &timestamp,
                )?;
                attach_column_to_views(
                    &transaction,
                    &table_id,
                    &base_id,
                    &source_id,
                    &workspace_id,
                    &src_col_id,
                    &timestamp,
                )?;
                (src_col_id, dst_col_id)
            } else {
                let src_order = next_column_order(&transaction, &table_id)?;
                let src_col = json!({
                    "title": title,
                    "column_name": title,
                    "uidt": "LinkToAnotherRecord",
                    "meta": body.get("meta").cloned().unwrap_or_else(|| json!({}))
                });
                let src_col_id = insert_column(
                    &transaction,
                    &table_id,
                    &base_id,
                    &source_id,
                    &workspace_id,
                    &src_col,
                    src_order,
                    &timestamp,
                )?;
                attach_column_to_views(
                    &transaction,
                    &table_id,
                    &base_id,
                    &source_id,
                    &workspace_id,
                    &src_col_id,
                    &timestamp,
                )?;

                let dst_order = next_column_order(&transaction, child_id)?;
                let dst_col = json!({
                    "title": table_title.clone(),
                    "column_name": table_title.clone(),
                    "uidt": "LinkToAnotherRecord",
                    "meta": {}
                });
                let dst_col_id = insert_column(
                    &transaction,
                    child_id,
                    &base_id,
                    &source_id,
                    &workspace_id,
                    &dst_col,
                    dst_order,
                    &timestamp,
                )?;
                attach_column_to_views(
                    &transaction,
                    child_id,
                    &base_id,
                    &source_id,
                    &workspace_id,
                    &dst_col_id,
                    &timestamp,
                )?;
                (src_col_id, dst_col_id)
            };

            transaction.execute(
                "INSERT INTO nc_col_relations_v2 (id, fk_column_id, fk_related_model_id, relation_type, direction, fk_relation_column_id, fk_parent_model_id, fk_child_model_id, junction_table, base_id, fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?12)",
                params![id("l", 15), src_col_id, child_id, src_type, src_dir, dst_col_id, parent_model, child_model, junction_table, base_id, workspace_id, timestamp],
            )?;
            transaction.execute(
                "INSERT INTO nc_col_relations_v2 (id, fk_column_id, fk_related_model_id, relation_type, direction, fk_relation_column_id, fk_parent_model_id, fk_child_model_id, junction_table, base_id, fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?12)",
                params![id("l", 15), dst_col_id, table_id, dst_type, dst_dir, src_col_id, parent_model, child_model, junction_table, base_id, workspace_id, timestamp],
            )?;
        }
        "Lookup" => {
            let rel_col_id = body
                .get("fk_relation_column_id")
                .and_then(Value::as_str)
                .ok_or_else(|| AppError::BadRequest("fk_relation_column_id is required".into()))?;
            let lookup_col_id = body
                .get("fk_lookup_column_id")
                .and_then(Value::as_str)
                .ok_or_else(|| AppError::BadRequest("fk_lookup_column_id is required".into()))?;
            let order = next_column_order(&transaction, &table_id)?;
            let col_id = insert_column(
                &transaction,
                &table_id,
                &base_id,
                &source_id,
                &workspace_id,
                &body,
                order,
                &timestamp,
            )?;
            transaction.execute(
                "INSERT INTO nc_col_lookup_v2 (id, fk_column_id, fk_relation_column_id, fk_lookup_column_id, base_id, fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?7)",
                params![id("lk", 14), col_id, rel_col_id, lookup_col_id, base_id, workspace_id, timestamp],
            )?;
            attach_column_to_views(
                &transaction,
                &table_id,
                &base_id,
                &source_id,
                &workspace_id,
                &col_id,
                &timestamp,
            )?;
        }
        "Rollup" => {
            let rel_col_id = body
                .get("fk_relation_column_id")
                .and_then(Value::as_str)
                .ok_or_else(|| AppError::BadRequest("fk_relation_column_id is required".into()))?;
            let rollup_col_id = body
                .get("fk_rollup_column_id")
                .and_then(Value::as_str)
                .ok_or_else(|| AppError::BadRequest("fk_rollup_column_id is required".into()))?;
            let rollup_fn = body
                .get("rollup_function")
                .and_then(Value::as_str)
                .unwrap_or("count");
            let order = next_column_order(&transaction, &table_id)?;
            let col_id = insert_column(
                &transaction,
                &table_id,
                &base_id,
                &source_id,
                &workspace_id,
                &body,
                order,
                &timestamp,
            )?;
            transaction.execute(
                "INSERT INTO nc_col_rollup_v2 (id, fk_column_id, fk_relation_column_id, fk_rollup_column_id, rollup_function, base_id, fk_workspace_id, created_at, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8)",
                params![id("rl", 14), col_id, rel_col_id, rollup_col_id, rollup_fn, base_id, workspace_id, timestamp],
            )?;
            attach_column_to_views(
                &transaction,
                &table_id,
                &base_id,
                &source_id,
                &workspace_id,
                &col_id,
                &timestamp,
            )?;
        }
        _ => {
            let mut existing_names: std::collections::HashSet<String> = {
                let mut stmt = transaction.prepare(
                    "SELECT column_name FROM nc_columns_v2 WHERE fk_model_id = ?1",
                )?;
                let rows = stmt.query_map([&table_id], |r| r.get::<_, String>(0))?;
                rows.collect::<rusqlite::Result<Vec<_>>>()?
                    .into_iter()
                    .map(|s| s.to_lowercase())
                    .collect()
            };
            let desired_name = body
                .get("column_name")
                .and_then(Value::as_str)
                .unwrap_or(title);
            let col_name = unique_physical_column_name(&mut existing_names, desired_name);
            let dt = sql_type(uidt);
            if !dt.is_empty() {
                transaction.execute(
                    &format!(
                        "ALTER TABLE {} ADD COLUMN {} {dt}",
                        quote_identifier(&physical_name),
                        quote_identifier(&col_name)
                    ),
                    [],
                )?;
            }
            let mut body_with_name = body.clone();
            if let Some(obj) = body_with_name.as_object_mut() {
                obj.insert("column_name".into(), json!(col_name));
            }
            let order = next_column_order(&transaction, &table_id)?;
            let col_id = insert_column(
                &transaction,
                &table_id,
                &base_id,
                &source_id,
                &workspace_id,
                &body_with_name,
                order,
                &timestamp,
            )?;
            attach_column_to_views(
                &transaction,
                &table_id,
                &base_id,
                &source_id,
                &workspace_id,
                &col_id,
                &timestamp,
            )?;
        }
    }

    transaction.commit()?;
    drop(connection);
    let connection = state.db.connection()?;
    Ok(Json(table_value(&connection, &table_id)?))
}

pub async fn column_update(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(column_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    let (table_id, base_id, workspace_id, current_title, current_meta, current_opts): (
        String,
        String,
        String,
        String,
        Option<String>,
        Option<String>,
    ) = connection
        .query_row(
            "SELECT fk_model_id, base_id, fk_workspace_id, title, meta, col_options FROM nc_columns_v2 WHERE id = ?1",
            [&column_id],
            |row| {
                Ok((
                    row.get(0)?,
                    row.get(1)?,
                    row.get(2)?,
                    row.get(3)?,
                    row.get(4)?,
                    row.get(5)?,
                ))
            },
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Column not found".into()))?;
    require_table_role(&connection, &table_id, &user.id)?;

    let title = body
        .get("title")
        .and_then(Value::as_str)
        .unwrap_or(&current_title);
    let meta = body
        .get("meta")
        .map(|v| v.to_string())
        .or(current_meta)
        .unwrap_or_else(|| "{}".to_string());
    let col_options = if body.get("colOptions").is_some() {
        normalize_select_options(body.get("colOptions"), &column_id, &base_id, &workspace_id)
    } else {
        current_opts
    };
    connection.execute(
        "UPDATE nc_columns_v2 SET title = ?2, meta = ?3, col_options = ?4, updated_at = ?5 WHERE id = ?1",
        params![column_id, title, meta, col_options, now()],
    )?;
    Ok(Json(table_value(&connection, &table_id)?))
}

pub async fn column_delete(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(column_id): Path<String>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let connection = state.db.connection()?;
    let table_id: String = connection
        .query_row(
            "SELECT fk_model_id FROM nc_columns_v2 WHERE id = ?1",
            [&column_id],
            |row| row.get(0),
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Column not found".into()))?;
    require_table_role(&connection, &table_id, &user.id)?;

    connection.execute(
        "DELETE FROM nc_col_relations_v2 WHERE fk_column_id = ?1 OR fk_relation_column_id = ?1",
        [&column_id],
    )?;
    connection.execute(
        "DELETE FROM nc_col_lookup_v2 WHERE fk_column_id = ?1",
        [&column_id],
    )?;
    connection.execute(
        "DELETE FROM nc_col_rollup_v2 WHERE fk_column_id = ?1",
        [&column_id],
    )?;
    connection.execute(
        "DELETE FROM nc_view_columns_v2 WHERE fk_column_id = ?1",
        [&column_id],
    )?;
    connection.execute("DELETE FROM nc_columns_v2 WHERE id = ?1", [&column_id])?;
    Ok(Json(table_value(&connection, &table_id)?))
}
