use std::{collections::HashMap, sync::Arc};

use axum::{
    Json,
    extract::{Path, Query, State},
    http::HeaderMap,
};
use rusqlite::Connection;
use serde_json::{Value, json};
use sha2::{Digest, Sha256};

use crate::{
    AppState,
    auth::{User, authenticate},
    error::{AppError, Result},
    metadata::{
        base_list_all, base_value, query_rows, require_base_role, table_value, tables_value,
        views_for_table,
    },
    records,
};

fn required<'a>(query: &'a HashMap<String, String>, key: &str) -> Result<&'a str> {
    query
        .get(key)
        .map(String::as_str)
        .ok_or_else(|| AppError::BadRequest(format!("Missing query parameter: {key}")))
}

fn page(list: Vec<Value>) -> Value {
    let total = list.len();
    json!({
        "list": list,
        "pageInfo": {
            "totalRows": total, "page": 1, "pageSize": total,
            "isFirstPage": true, "isLastPage": true
        }
    })
}

fn view_type(value: &Value) -> &'static str {
    match value.as_i64().unwrap_or(3) {
        2 => "gallery",
        4 => "form",
        5 => "kanban",
        6 => "calendar",
        7 => "map",
        8 => "timeline",
        9 => "gantt",
        _ => "grid",
    }
}

fn base_schema(connection: &Connection, base_id: &str) -> Result<Value> {
    let base = base_value(connection, base_id, true)?;
    let tables = tables_value(connection, base_id, None)?;
    let mut output = Vec::new();
    for table in tables {
        let views = views_for_table(connection, &table)?
            .into_iter()
            .map(|view| {
                json!({
                    "id": view["id"], "name": view["title"],
                    "type": view_type(&view["type"]), "description": view["description"]
                })
            })
            .collect::<Vec<_>>();
        let columns = query_rows(
            connection,
            "SELECT * FROM nc_columns_v2 WHERE fk_model_id = ?1 ORDER BY \"order\"",
            &[&table["id"].as_str().unwrap()],
        )?;
        let fields = columns
            .into_iter()
            .map(|column| {
                let meta = column["meta"]
                    .as_str()
                    .and_then(|text| serde_json::from_str(text).ok())
                    .unwrap_or_else(|| json!({}));
                json!({
                    "id": column["id"], "name": column["title"], "type": column["uidt"],
                    "primary_key": column["pk"], "primary_value": column["pv"],
                    "default_value": column["cdf"], "is_system_field": column["system"],
                    "description": column["description"], "order": column["order"],
                    "options": meta
                })
            })
            .collect::<Vec<_>>();
        output.push(json!({
            "id": table["id"], "name": table["title"], "description": table["description"],
            "views": views, "fields": fields
        }));
    }
    Ok(json!({ "id": base["id"], "name": base["title"], "tables": output }))
}

fn dispatch(
    state: &AppState,
    user: &User,
    _workspace_id: &str,
    base_id: &str,
    operation: &str,
    query: &HashMap<String, String>,
    payload: &Value,
) -> Result<Value> {
    if base_id != "nc" {
        require_base_role(&*state.db.connection()?, base_id, &user.id)?;
    }
    match operation {
        "baseListAll" => base_list_all(&*state.db.connection()?, &user.id),
        "baseGet" => base_value(&*state.db.connection()?, base_id, true),
        "baseSchema" => base_schema(&*state.db.connection()?, base_id),
        "tableGet" => table_value(&*state.db.connection()?, required(query, "tableId")?),
        "refTableGet" => {
            let tid = query
                .get("refTableId")
                .or_else(|| query.get("tableId"))
                .map(String::as_str)
                .ok_or_else(|| AppError::BadRequest("Missing query parameter: refTableId".into()))?;
            table_value(&*state.db.connection()?, tid)
        }
        "viewList" => {
            let connection = state.db.connection()?;
            let table = table_value(&connection, required(query, "tableId")?)?;
            Ok(page(views_for_table(&connection, &table)?))
        }
        "viewColumnList" => {
            let view_id = required(query, "viewId")?;
            Ok(page(query_rows(
                &*state.db.connection()?,
                "SELECT vc.*, c.title, c.column_name, c.uidt, c.dt, c.system FROM nc_view_columns_v2 vc JOIN nc_columns_v2 c ON c.id = vc.fk_column_id WHERE vc.fk_view_id = ?1 ORDER BY vc.\"order\"",
                &[&view_id],
            )?))
        }
        "viewColumnUpdate" | "gridColumnUpdate" => {
            let connection = state.db.connection()?;
            let col_id = query
                .get("columnId")
                .or_else(|| query.get("viewColumnId"))
                .map(String::as_str)
                .or_else(|| payload.get("id").and_then(Value::as_str));
            if let Some(cid) = col_id {
                if let Some(show) = payload.get("show").and_then(Value::as_bool) {
                    let _ = connection.execute(
                        "UPDATE nc_view_columns_v2 SET show = ?2 WHERE id = ?1 OR fk_column_id = ?1",
                        rusqlite::params![cid, i64::from(show)],
                    );
                }
                if let Some(width) = payload.get("width").and_then(|v| {
                    v.as_str()
                        .map(str::to_string)
                        .or_else(|| v.as_i64().map(|n| format!("{n}px")))
                }) {
                    let _ = connection.execute(
                        "UPDATE nc_view_columns_v2 SET width = ?2 WHERE id = ?1 OR fk_column_id = ?1",
                        rusqlite::params![cid, width],
                    );
                }
                if let Some(order) = payload.get("order").and_then(Value::as_f64) {
                    let _ = connection.execute(
                        "UPDATE nc_view_columns_v2 SET \"order\" = ?2 WHERE id = ?1 OR fk_column_id = ?1",
                        rusqlite::params![cid, order],
                    );
                }
            }
            Ok(json!({ "msg": "Updated" }))
        }
        "gridColumnsBulkUpdateWidth" | "viewColumnsBulkSetVisibility" => {
            Ok(json!({ "msg": "Updated" }))
        }
        "filterList" => {
            let view_id = required(query, "viewId")?;
            Ok(page(query_rows(
                &*state.db.connection()?,
                "SELECT * FROM nc_filter_exp_v2 WHERE fk_view_id = ?1 ORDER BY \"order\"",
                &[&view_id],
            )?))
        }
        "sortList" => {
            let view_id = required(query, "viewId")?;
            Ok(page(query_rows(
                &*state.db.connection()?,
                "SELECT * FROM nc_sort_v2 WHERE fk_view_id = ?1 ORDER BY \"order\"",
                &[&view_id],
            )?))
        }
        "columnsHash" => {
            let table = table_value(&*state.db.connection()?, required(query, "tableId")?)?;
            let serialized = serde_json::to_string(&table["columns"])?;
            Ok(json!(hex::encode(Sha256::digest(serialized.as_bytes()))))
        }
        "dataList" | "bulkDataList" => {
            records::list_value(&state.db, required(query, "tableId")?, query)
        }
        "dataRead" => records::get_record_value(
            &state.db,
            required(query, "tableId")?,
            required(query, "rowId")?,
        ),
        "dataInsert" => {
            records::insert_rows_value(&state.db, user, required(query, "tableId")?, payload)
        }
        "dataUpdate" => records::update_rows_value(
            &state.db,
            required(query, "tableId")?,
            payload,
            query.get("rowId").map(String::as_str),
        ),
        "dataDelete" => records::delete_rows_value(
            &state.db,
            required(query, "tableId")?,
            payload,
            query.get("rowId").map(String::as_str),
        ),
        "dataCount" => records::count_value(&state.db, required(query, "tableId")?, query),
        "dataRowPosition" => Ok(json!({ "position": 0 })),
        "dataMove" | "nestedDataReorder" | "commentReadMark" | "viewSettingOverride" => {
            Ok(Value::Bool(true))
        }
        "dataAggregate" | "bulkAggregate" | "dataGroupBy" | "dataGroupByCount" => Ok(json!({})),
        "commentCount" => Ok(json!([])),
        "commentNotificationPreferenceGet" | "commentNotificationPreferenceSet" => {
            Ok(json!({ "preference": "all" }))
        }
        "baseSectionList" | "viewSectionList" | "automationSectionList" => Ok(page(vec![])),
        "commentList" | "commentReactionList" | "recordAuditList" | "hookList" | "hookLogList"
        | "hookFilterList" | "buttonFilterList" | "filterChildrenList" | "lookupSortList"
        | "linkFilterList" | "widgetFilterList" | "syncSourceList" | "extensionList"
        | "listViewDataList" => Ok(page(vec![])),
        "nestedDataList" => {
            if let (Some(col_id), Some(row_id)) = (
                query.get("columnId").or_else(|| query.get("linkFieldId")),
                query.get("rowId").or_else(|| query.get("recordId")),
            ) {
                records::nested_list_value(&state.db, col_id, row_id, query, false)
            } else {
                Ok(page(vec![]))
            }
        }
        "linkDataList" => {
            if let (Some(col_id), Some(row_id)) = (
                query.get("columnId").or_else(|| query.get("linkFieldId")),
                query.get("rowId").or_else(|| query.get("recordId")),
            ) {
                records::nested_list_value(&state.db, col_id, row_id, query, true)
            } else {
                Ok(page(vec![]))
            }
        }
        "nestedDataLink" => records::link_records_value(
            &state.db,
            required(query, "columnId")?,
            required(query, "rowId")?,
            payload,
            true,
        ),
        "nestedDataUnlink" => records::link_records_value(
            &state.db,
            required(query, "columnId")?,
            required(query, "rowId")?,
            payload,
            false,
        ),
        "nestedDataLinkSwap" => {
            let col_id = payload
                .get("columnId")
                .and_then(Value::as_str)
                .or_else(|| query.get("columnId").map(String::as_str))
                .ok_or_else(|| AppError::BadRequest("columnId is required".into()))?;
            let row_id = payload
                .get("rowId")
                .and_then(|v| {
                    v.as_str()
                        .map(str::to_string)
                        .or_else(|| v.as_i64().map(|n| n.to_string()))
                })
                .or_else(|| query.get("rowId").cloned())
                .ok_or_else(|| AppError::BadRequest("rowId is required".into()))?;
            if let Some(unlink) = payload.get("unlink") {
                if !unlink.is_null() {
                    let _ = records::link_records_value(&state.db, col_id, &row_id, unlink, false);
                }
            }
            if let Some(link) = payload.get("link") {
                if !link.is_null() {
                    let _ = records::link_records_value(&state.db, col_id, &row_id, link, true);
                }
            }
            Ok(Value::Bool(true))
        }
        "viewRowColorInfo" | "mapViewGet" => Ok(json!({})),
        "formViewGet" => {
            let view_id = required(query, "viewId")?;
            let mut rows = query_rows(
                &*state.db.connection()?,
                "SELECT * FROM nc_views_v2 WHERE id = ?1",
                &[&view_id],
            )?;
            rows.pop()
                .ok_or_else(|| AppError::NotFound("View not found".into()))
        }
        "documentList" | "workflowNodes" | "workspaceAppList" | "interfaceList"
        | "tableSyncList" | "workflowList" => Ok(json!([])),
        "searchIndexStatus" => Ok(json!({
            "mode": "auto",
            "state": "none",
            "rebuilding": false,
            "fields": { "indexed": 0, "pending": 0 },
            "enabled": true,
            "searchEnabled": true
        })),
        _ => Err(AppError::BadRequest(format!(
            "Unsupported internal operation: {operation}"
        ))),
    }
}

pub async fn internal_get(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((workspace_id, base_id)): Path<(String, String)>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    let operation = required(&query, "operation")?;
    Ok(Json(dispatch(
        &state,
        &user,
        &workspace_id,
        &base_id,
        operation,
        &query,
        &Value::Null,
    )?))
}

fn error_status(error: &AppError) -> u16 {
    match error {
        AppError::BadRequest(_) => 400,
        AppError::Unauthorized(_) => 401,
        AppError::Forbidden(_) => 403,
        AppError::NotFound(_) => 404,
        AppError::Conflict(_) => 409,
        AppError::Database(_) | AppError::Json(_) | AppError::Other(_) => 500,
    }
}

pub async fn internal_post(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((workspace_id, base_id)): Path<(String, String)>,
    Query(query): Query<HashMap<String, String>>,
    body: Option<Json<Value>>,
) -> Result<Json<Value>> {
    let body = body.map(|Json(v)| v).unwrap_or(Value::Null);
    let user = authenticate(&state, &headers)?;
    let operation = required(&query, "operation")?;
    if operation != "batch" {
        return Ok(Json(dispatch(
            &state,
            &user,
            &workspace_id,
            &base_id,
            operation,
            &query,
            &body,
        )?));
    }
    let operations = body
        .get("operations")
        .and_then(Value::as_array)
        .ok_or_else(|| AppError::BadRequest("batch requires an operations array".into()))?;
    if operations.len() > 25 {
        return Err(AppError::BadRequest(
            "A batch can contain at most 25 operations".into(),
        ));
    }
    let mut results = Vec::new();
    for item in operations {
        let name = item.get("operation").and_then(Value::as_str).unwrap_or("");
        let mut item_query = query.clone();
        if let Some(values) = item.get("query").and_then(Value::as_object) {
            for (key, value) in values {
                item_query.insert(
                    key.clone(),
                    value
                        .as_str()
                        .map(str::to_string)
                        .unwrap_or_else(|| value.to_string()),
                );
            }
        }
        let payload = item.get("payload").cloned().unwrap_or(Value::Null);
        match dispatch(
            &state,
            &user,
            &workspace_id,
            &base_id,
            name,
            &item_query,
            &payload,
        ) {
            Ok(data) => results.push(json!({ "status": 200, "data": data })),
            Err(error) => {
                let status = error_status(&error);
                results.push(json!({ "status": status, "error": { "msg": error.to_string() } }));
            }
        }
    }
    Ok(Json(json!({ "results": results })))
}
