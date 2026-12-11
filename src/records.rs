use std::{collections::HashMap, sync::Arc};

use axum::{
    Json,
    extract::{Path, Query, State},
    http::HeaderMap,
};
use rusqlite::{Connection, OptionalExtension, ToSql, params, types::Value as SqlValue};
use serde_json::{Map, Number, Value, json};

use crate::{
    AppState,
    auth::{User, authenticate},
    db::{Database, now},
    error::{AppError, Result},
    metadata::{query_rows, require_table_role, require_view_role, row_json},
};

fn table_name(connection: &Connection, model_id: &str) -> Result<String> {
    connection
        .query_row(
            "SELECT table_name FROM nc_models_v2 WHERE id = ?1 AND COALESCE(deleted, 0) = 0",
            [model_id],
            |row| row.get(0),
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Table not found".into()))
}

fn columns(connection: &Connection, model_id: &str) -> Result<Vec<Value>> {
    query_rows(
        connection,
        "SELECT * FROM nc_columns_v2 WHERE fk_model_id = ?1 ORDER BY \"order\"",
        &[&model_id],
    )
}

fn authenticate_table(state: &AppState, headers: &HeaderMap, model_id: &str) -> Result<User> {
    let user = authenticate(state, headers)?;
    require_table_role(&*state.db.connection()?, model_id, &user.id)?;
    Ok(user)
}

fn quote(identifier: &str) -> String {
    format!("\"{}\"", identifier.replace('"', "\"\""))
}

struct RelationMeta {
    fk_related_model_id: String,
    relation_type: String,
    direction: String,
    junction_table: String,
    related_table_name: String,
    related_pv_col: String,
    related_pv_title: String,
}

struct LookupMeta {
    fk_relation_column_id: String,
    lookup_col_name: String,
    lookup_col_uidt: String,
}

struct RollupMeta {
    fk_relation_column_id: String,
    rollup_col_name: String,
    rollup_function: String,
}

struct TableEnrichment {
    relations: HashMap<String, RelationMeta>,
    lookups: HashMap<String, LookupMeta>,
    rollups: HashMap<String, RollupMeta>,
}

fn load_enrichment(connection: &Connection, model_id: &str) -> Result<TableEnrichment> {
    let mut relations = HashMap::new();
    let rel_rows = query_rows(
        connection,
        "SELECT r.fk_column_id, r.fk_related_model_id, r.relation_type, r.direction, r.junction_table, m.table_name AS related_table_name
         FROM nc_col_relations_v2 r
         JOIN nc_columns_v2 c ON c.id = r.fk_column_id
         JOIN nc_models_v2 m ON m.id = r.fk_related_model_id
         WHERE c.fk_model_id = ?1",
        &[&model_id],
    )?;
    for row in rel_rows {
        let col_id = row["fk_column_id"].as_str().unwrap_or("").to_string();
        let rel_model_id = row["fk_related_model_id"].as_str().unwrap_or("").to_string();
        let (pv_col, pv_title): (String, String) = connection
            .query_row(
                "SELECT column_name, title FROM nc_columns_v2 WHERE fk_model_id = ?1 AND COALESCE(pv, 0) = 1 LIMIT 1",
                [&rel_model_id],
                |r| Ok((r.get(0)?, r.get(1)?)),
            )
            .optional()?
            .unwrap_or_else(|| ("id".to_string(), "Id".to_string()));
        relations.insert(
            col_id,
            RelationMeta {
                fk_related_model_id: rel_model_id,
                relation_type: row["relation_type"].as_str().unwrap_or("hm").to_string(),
                direction: row["direction"].as_str().unwrap_or("parent").to_string(),
                junction_table: row["junction_table"].as_str().unwrap_or("").to_string(),
                related_table_name: row["related_table_name"].as_str().unwrap_or("").to_string(),
                related_pv_col: pv_col,
                related_pv_title: pv_title,
            },
        );
    }

    let mut lookups = HashMap::new();
    let lk_rows = query_rows(
        connection,
        "SELECT l.fk_column_id, l.fk_relation_column_id, tc.column_name AS lookup_col_name, tc.uidt AS lookup_col_uidt
         FROM nc_col_lookup_v2 l
         JOIN nc_columns_v2 c ON c.id = l.fk_column_id
         JOIN nc_columns_v2 tc ON tc.id = l.fk_lookup_column_id
         WHERE c.fk_model_id = ?1",
        &[&model_id],
    )?;
    for row in lk_rows {
        let col_id = row["fk_column_id"].as_str().unwrap_or("").to_string();
        lookups.insert(
            col_id,
            LookupMeta {
                fk_relation_column_id: row["fk_relation_column_id"].as_str().unwrap_or("").to_string(),
                lookup_col_name: row["lookup_col_name"].as_str().unwrap_or("id").to_string(),
                lookup_col_uidt: row["lookup_col_uidt"].as_str().unwrap_or("SingleLineText").to_string(),
            },
        );
    }

    let mut rollups = HashMap::new();
    let rl_rows = query_rows(
        connection,
        "SELECT r.fk_column_id, r.fk_relation_column_id, tc.column_name AS rollup_col_name, r.rollup_function
         FROM nc_col_rollup_v2 r
         JOIN nc_columns_v2 c ON c.id = r.fk_column_id
         JOIN nc_columns_v2 tc ON tc.id = r.fk_rollup_column_id
         WHERE c.fk_model_id = ?1",
        &[&model_id],
    )?;
    for row in rl_rows {
        let col_id = row["fk_column_id"].as_str().unwrap_or("").to_string();
        rollups.insert(
            col_id,
            RollupMeta {
                fk_relation_column_id: row["fk_relation_column_id"].as_str().unwrap_or("").to_string(),
                rollup_col_name: row["rollup_col_name"].as_str().unwrap_or("id").to_string(),
                rollup_function: row["rollup_function"].as_str().unwrap_or("count").to_string(),
            },
        );
    }

    Ok(TableEnrichment {
        relations,
        lookups,
        rollups,
    })
}

fn linked_ids(connection: &Connection, rel: &RelationMeta, row_id: i64) -> Result<Vec<i64>> {
    let sql = if rel.direction == "parent" {
        format!(
            "SELECT r.\"child_id\" FROM {} r JOIN {} t ON t.\"id\" = r.\"child_id\" WHERE r.\"parent_id\" = ?1 AND COALESCE(t.\"__nc_deleted\", 0) = 0 ORDER BY r.rowid",
            quote(&rel.junction_table),
            quote(&rel.related_table_name)
        )
    } else {
        format!(
            "SELECT r.\"parent_id\" FROM {} r JOIN {} t ON t.\"id\" = r.\"parent_id\" WHERE r.\"child_id\" = ?1 AND COALESCE(t.\"__nc_deleted\", 0) = 0 ORDER BY r.rowid",
            quote(&rel.junction_table),
            quote(&rel.related_table_name)
        )
    };
    let mut stmt = connection.prepare(&sql)?;
    let ids = stmt.query_map([row_id], |r| r.get::<_, i64>(0))?;
    Ok(ids.collect::<rusqlite::Result<Vec<_>>>()?)
}

fn fetch_related_column_values(
    connection: &Connection,
    rel: &RelationMeta,
    ids: &[i64],
    col_name: &str,
) -> Result<Vec<(i64, Value)>> {
    if ids.is_empty() {
        return Ok(Vec::new());
    }
    let mut results = Vec::with_capacity(ids.len());
    let sql = format!(
        "SELECT \"id\", {} FROM {} WHERE \"id\" = ?1 AND COALESCE(\"__nc_deleted\", 0) = 0",
        quote(col_name),
        quote(&rel.related_table_name)
    );
    let mut stmt = connection.prepare(&sql)?;
    for &rid in ids {
        if let Some(row) = stmt.query_row([rid], row_json).optional()? {
            let val = row.get(col_name).cloned().unwrap_or(Value::Null);
            results.push((rid, val));
        }
    }
    Ok(results)
}

fn number_value(v: f64) -> Value {
    if (v - v.round()).abs() < 1e-9 && v.abs() < (i64::MAX as f64) {
        Value::Number((v.round() as i64).into())
    } else {
        Number::from_f64((v * 10000.0).round() / 10000.0)
            .map(Value::Number)
            .unwrap_or(Value::Null)
    }
}

fn output_row(
    connection: &Connection,
    row: Value,
    columns: &[Value],
    enrichment: &TableEnrichment,
) -> Result<Value> {
    let input = row.as_object().unwrap();
    let row_id = input.get("id").and_then(Value::as_i64).unwrap_or(0);
    let mut output = Map::new();
    let mut linked_cache: HashMap<String, Vec<i64>> = HashMap::new();

    for (col_id, rel) in &enrichment.relations {
        linked_cache.insert(col_id.clone(), linked_ids(connection, rel, row_id)?);
    }

    for column in columns {
        let col_id = column["id"].as_str().unwrap_or("");
        let physical = column["column_name"].as_str().unwrap_or("");
        let title = column["title"].as_str().unwrap_or(physical);
        let uidt = column["uidt"].as_str().unwrap_or("");
        let system = column["system"].as_bool().unwrap_or(false);
        if system && !matches!(uidt, "ID" | "CreatedTime" | "LastModifiedTime") {
            continue;
        }
        let value = match uidt {
            "LinkToAnotherRecord" | "Links" => {
                if let Some(rel) = enrichment.relations.get(col_id) {
                    let ids = linked_cache.get(col_id).map(Vec::as_slice).unwrap_or(&[]);
                    let vals = fetch_related_column_values(connection, rel, ids, &rel.related_pv_col)?;
                    if rel.relation_type == "bt" {
                        vals.into_iter()
                            .next()
                            .map(|(rid, pv)| {
                                let mut obj = Map::new();
                                obj.insert("Id".into(), json!(rid));
                                if rel.related_pv_title != "Id" {
                                    obj.insert(rel.related_pv_title.clone(), pv);
                                }
                                Value::Object(obj)
                            })
                            .unwrap_or(Value::Null)
                    } else {
                        Value::Array(
                            vals.into_iter()
                                .map(|(rid, pv)| {
                                    let mut obj = Map::new();
                                    obj.insert("Id".into(), json!(rid));
                                    if rel.related_pv_title != "Id" {
                                        obj.insert(rel.related_pv_title.clone(), pv);
                                    }
                                    Value::Object(obj)
                                })
                                .collect(),
                        )
                    }
                } else {
                    Value::Null
                }
            }
            "Lookup" => {
                if let Some(lk) = enrichment.lookups.get(col_id) {
                    if let Some(rel) = enrichment.relations.get(&lk.fk_relation_column_id) {
                        let ids = linked_cache
                            .get(&lk.fk_relation_column_id)
                            .map(Vec::as_slice)
                            .unwrap_or(&[]);
                        let vals = fetch_related_column_values(connection, rel, ids, &lk.lookup_col_name)?;
                        let mapped: Vec<Value> = vals
                            .into_iter()
                            .map(|(_, v)| {
                                if lk.lookup_col_uidt == "Checkbox" {
                                    Value::Bool(v.as_i64().unwrap_or(0) != 0)
                                } else {
                                    v
                                }
                            })
                            .collect();
                        if rel.relation_type == "bt" {
                            mapped.into_iter().next().unwrap_or(Value::Null)
                        } else {
                            Value::Array(mapped)
                        }
                    } else {
                        Value::Null
                    }
                } else {
                    Value::Null
                }
            }
            "Rollup" => {
                if let Some(rl) = enrichment.rollups.get(col_id) {
                    if let Some(rel) = enrichment.relations.get(&rl.fk_relation_column_id) {
                        let ids = linked_cache
                            .get(&rl.fk_relation_column_id)
                            .map(Vec::as_slice)
                            .unwrap_or(&[]);
                        let vals = fetch_related_column_values(connection, rel, ids, &rl.rollup_col_name)?;
                        let non_null: Vec<Value> = vals
                            .into_iter()
                            .map(|(_, v)| v)
                            .filter(|v| !v.is_null())
                            .collect();
                        let nums: Vec<f64> = non_null
                            .iter()
                            .filter_map(|v| {
                                v.as_f64()
                                    .or_else(|| v.as_i64().map(|n| n as f64))
                                    .or_else(|| v.as_str().and_then(|s| s.parse::<f64>().ok()))
                            })
                            .collect();
                        match rl.rollup_function.to_lowercase().as_str() {
                            "count" => json!(non_null.len() as i64),
                            "countdistinct" => {
                                let uniq: std::collections::HashSet<String> =
                                    non_null.iter().map(|v| v.to_string()).collect();
                                json!(uniq.len() as i64)
                            }
                            "sum" => number_value(nums.iter().sum()),
                            "avg" => {
                                if nums.is_empty() {
                                    json!(0)
                                } else {
                                    number_value(nums.iter().sum::<f64>() / nums.len() as f64)
                                }
                            }
                            "min" => nums
                                .into_iter()
                                .reduce(f64::min)
                                .map(number_value)
                                .unwrap_or(Value::Null),
                            "max" => nums
                                .into_iter()
                                .reduce(f64::max)
                                .map(number_value)
                                .unwrap_or(Value::Null),
                            _ => json!(non_null.len() as i64),
                        }
                    } else {
                        json!(0)
                    }
                } else {
                    json!(0)
                }
            }
            "Checkbox" => {
                let raw = input.get(physical).cloned().unwrap_or(Value::Null);
                Value::Bool(raw.as_i64().unwrap_or(0) != 0)
            }
            "JSON" => {
                let raw = input.get(physical).cloned().unwrap_or(Value::Null);
                if let Some(text) = raw.as_str() {
                    serde_json::from_str(text).unwrap_or(Value::Null)
                } else {
                    raw
                }
            }
            "MultiSelect" => input.get(physical).cloned().unwrap_or(Value::Null),
            _ => input.get(physical).cloned().unwrap_or(Value::Null),
        };
        output.insert(title.to_string(), value);
    }
    Ok(Value::Object(output))
}

fn page_size(query: &HashMap<String, String>) -> (i64, i64) {
    let limit = query
        .get("limit")
        .or_else(|| query.get("pageSize"))
        .and_then(|value| value.parse::<i64>().ok())
        .unwrap_or(25)
        .clamp(1, 1000);
    let offset = query
        .get("offset")
        .and_then(|value| value.parse::<i64>().ok())
        .unwrap_or(0)
        .max(0);
    (limit, offset)
}

fn order_sql(query: &HashMap<String, String>, columns: &[Value]) -> String {
    let mut expressions = Vec::new();
    if let Some(sort) = query.get("sort") {
        for item in sort.split(',') {
            let item = item.trim();
            let descending = item.starts_with('-');
            let name = item.trim_start_matches(['-', '+']);
            if let Some(column) = columns.iter().find(|column| {
                column["title"].as_str() == Some(name)
                    || column["column_name"].as_str() == Some(name)
            }) {
                expressions.push(format!(
                    "{} {}",
                    quote(column["column_name"].as_str().unwrap()),
                    if descending { "DESC" } else { "ASC" }
                ));
            }
        }
    }
    if expressions.is_empty() {
        "\"nc_order\" ASC, \"id\" ASC".to_string()
    } else {
        expressions.join(", ")
    }
}

fn where_clause_sql(
    query: &HashMap<String, String>,
    columns: &[Value],
) -> (String, Vec<SqlValue>) {
    let mut clauses = vec!["COALESCE(\"__nc_deleted\", 0) = 0".to_string()];
    let mut params: Vec<SqlValue> = Vec::new();
    if let Some(where_str) = query.get("where") {
        // Parse simple NocoDB where expressions like "(Id,eq,1)" or "(Title,like,%foo%)"
        for part in where_str.split("~and") {
            let trimmed = part.trim().trim_start_matches('(').trim_end_matches(')');
            let pieces: Vec<&str> = trimmed.splitn(3, ',').collect();
            if pieces.len() == 3 {
                let col_key = pieces[0].trim();
                let op = pieces[1].trim();
                let val = pieces[2].trim();
                if let Some(col) = columns.iter().find(|c| {
                    c["title"].as_str().map(|s| s.eq_ignore_ascii_case(col_key)).unwrap_or(false)
                        || c["column_name"].as_str().map(|s| s.eq_ignore_ascii_case(col_key)).unwrap_or(false)
                }) {
                    let phys = col["column_name"].as_str().unwrap();
                    let idx = params.len() + 1;
                    match op {
                        "eq" => {
                            clauses.push(format!("{} = ?{idx}", quote(phys)));
                            if let Ok(n) = val.parse::<i64>() {
                                params.push(SqlValue::Integer(n));
                            } else {
                                params.push(SqlValue::Text(val.to_string()));
                            }
                        }
                        "neq" => {
                            clauses.push(format!("{} != ?{idx}", quote(phys)));
                            params.push(SqlValue::Text(val.to_string()));
                        }
                        "like" => {
                            clauses.push(format!("CAST({} AS TEXT) LIKE ?{idx}", quote(phys)));
                            params.push(SqlValue::Text(val.to_string()));
                        }
                        "gt" => {
                            clauses.push(format!("{} > ?{idx}", quote(phys)));
                            params.push(SqlValue::Text(val.to_string()));
                        }
                        "lt" => {
                            clauses.push(format!("{} < ?{idx}", quote(phys)));
                            params.push(SqlValue::Text(val.to_string()));
                        }
                        "is" if val.eq_ignore_ascii_case("null") => {
                            clauses.push(format!("{} IS NULL", quote(phys)));
                        }
                        "isnot" if val.eq_ignore_ascii_case("null") => {
                            clauses.push(format!("{} IS NOT NULL", quote(phys)));
                        }
                        _ => {}
                    }
                }
            }
        }
    }
    (clauses.join(" AND "), params)
}

fn value_matches_term(val: &Value, needle_lower: &str) -> bool {
    match val {
        Value::Null => false,
        Value::Bool(b) => b.to_string().contains(needle_lower),
        Value::Number(n) => n.to_string().to_lowercase().contains(needle_lower),
        Value::String(s) => s.to_lowercase().contains(needle_lower),
        Value::Array(arr) => arr.iter().any(|v| value_matches_term(v, needle_lower)),
        Value::Object(map) => map
            .iter()
            .filter(|(k, _)| k.as_str() != "Id" && k.as_str() != "id")
            .any(|(_, v)| value_matches_term(v, needle_lower)),
    }
}

fn row_matches_search(row: &Value, term: &str) -> bool {
    let needle = term.trim().to_lowercase();
    if needle.is_empty() {
        return true;
    }
    let Some(map) = row.as_object() else {
        return false;
    };
    map.iter()
        .filter(|(k, _)| !matches!(k.as_str(), "Id" | "id" | "CreatedAt" | "UpdatedAt"))
        .any(|(_, v)| value_matches_term(v, &needle))
}

fn eval_where_clause_in_memory(row: &Value, clause: &str) -> bool {
    let trimmed = clause.trim().trim_start_matches('(').trim_end_matches(')');
    let pieces: Vec<&str> = trimmed.splitn(3, ',').collect();
    if pieces.len() != 3 {
        return true;
    }
    let col_key = pieces[0].trim();
    let op = pieces[1].trim();
    let val = pieces[2].trim();
    let Some(map) = row.as_object() else {
        return false;
    };
    let field_val = map
        .iter()
        .find(|(k, _)| k.eq_ignore_ascii_case(col_key))
        .map(|(_, v)| v)
        .unwrap_or(&Value::Null);
    let as_text = |v: &Value| -> String {
        match v {
            Value::Null => String::new(),
            Value::String(s) => s.clone(),
            Value::Number(n) => n.to_string(),
            Value::Bool(b) => b.to_string(),
            _ => v.to_string(),
        }
    };
    match op {
        "eq" => as_text(field_val).eq_ignore_ascii_case(val),
        "neq" => !as_text(field_val).eq_ignore_ascii_case(val),
        "like" => {
            let needle = val.trim_matches('%').to_lowercase();
            value_matches_term(field_val, &needle)
        }
        "nlike" => {
            let needle = val.trim_matches('%').to_lowercase();
            !value_matches_term(field_val, &needle)
        }
        "is" if val.eq_ignore_ascii_case("null") => field_val.is_null(),
        "isnot" if val.eq_ignore_ascii_case("null") => !field_val.is_null(),
        "blank" => field_val.is_null() || as_text(field_val).is_empty(),
        "notblank" => !field_val.is_null() && !as_text(field_val).is_empty(),
        _ => true,
    }
}

fn row_matches_where(row: &Value, where_str: &str) -> bool {
    // Handle top-level ~or and ~and expressions
    where_str.split("~and").all(|and_part| {
        and_part
            .split("~or")
            .any(|or_part| eval_where_clause_in_memory(row, or_part))
    })
}

pub fn list_value(
    database: &Database,
    model_id: &str,
    query: &HashMap<String, String>,
) -> Result<Value> {
    let connection = database.connection()?;
    let table = table_name(&connection, model_id)?;
    let columns = columns(&connection, model_id)?;
    let (limit, offset) = page_size(query);
    let search_term = query
        .get("search")
        .or_else(|| query.get("q"))
        .map(|s| s.trim())
        .filter(|s| !s.is_empty());
    let where_raw = query.get("where").map(|s| s.trim()).filter(|s| !s.is_empty());

    let needs_memory_filter = search_term.is_some()
        || where_raw
            .map(|w| w.contains("~or") || w.contains("like") || w.contains("blank"))
            .unwrap_or(false);

    let enrichment = load_enrichment(&connection, model_id)?;

    if needs_memory_filter {
        let sql = format!(
            "SELECT * FROM {} WHERE COALESCE(\"__nc_deleted\", 0) = 0 ORDER BY {}",
            quote(&table),
            order_sql(query, &columns)
        );
        let rows = query_rows(&connection, &sql, &[])?;
        let mut filtered = Vec::new();
        for row in rows {
            let enriched = output_row(&connection, row, &columns, &enrichment)?;
            if let Some(term) = search_term {
                if !row_matches_search(&enriched, term) {
                    continue;
                }
            }
            if let Some(w) = where_raw {
                if !row_matches_where(&enriched, w) {
                    continue;
                }
            }
            filtered.push(enriched);
        }
        let total = filtered.len() as i64;
        let list: Vec<Value> = filtered
            .into_iter()
            .skip(offset as usize)
            .take(limit as usize)
            .collect();
        let page = offset / limit + 1;
        let is_last = offset + list.len() as i64 >= total;
        return Ok(serde_json::json!({
            "list": list,
            "pageInfo": {
                "totalRows": total,
                "page": page,
                "pageSize": limit,
                "isFirstPage": offset == 0,
                "isLastPage": is_last
            }
        }));
    }

    let (where_sql, where_params) = where_clause_sql(query, &columns);
    let param_refs: Vec<&dyn ToSql> = where_params.iter().map(|v| v as &dyn ToSql).collect();
    let total: i64 = connection.query_row(
        &format!("SELECT COUNT(*) FROM {} WHERE {where_sql}", quote(&table)),
        param_refs.as_slice(),
        |row| row.get(0),
    )?;
    let sql = format!(
        "SELECT * FROM {} WHERE {where_sql} ORDER BY {} LIMIT {limit} OFFSET {offset}",
        quote(&table),
        order_sql(query, &columns)
    );
    let rows = query_rows(&connection, &sql, param_refs.as_slice())?;
    let page = offset / limit + 1;
    let is_last = offset + rows.len() as i64 >= total;
    let mut list = Vec::with_capacity(rows.len());
    for row in rows {
        list.push(output_row(&connection, row, &columns, &enrichment)?);
    }
    Ok(serde_json::json!({
        "list": list,
        "pageInfo": {
            "totalRows": total,
            "page": page,
            "pageSize": limit,
            "isFirstPage": offset == 0,
            "isLastPage": is_last
        }
    }))
}

pub fn count_value(
    database: &Database,
    model_id: &str,
    query: &HashMap<String, String>,
) -> Result<Value> {
    let has_filter = query.get("search").map(|s| !s.trim().is_empty()).unwrap_or(false)
        || query.get("q").map(|s| !s.trim().is_empty()).unwrap_or(false)
        || query.get("where").map(|s| !s.trim().is_empty()).unwrap_or(false);
    if has_filter {
        let mut q = query.clone();
        q.insert("limit".into(), "1".into());
        q.insert("offset".into(), "0".into());
        let res = list_value(database, model_id, &q)?;
        let total = res["pageInfo"]["totalRows"].as_i64().unwrap_or(0);
        return Ok(serde_json::json!({ "count": total }));
    }
    let connection = database.connection()?;
    let table = table_name(&connection, model_id)?;
    let count: i64 = connection.query_row(
        &format!(
            "SELECT COUNT(*) FROM {} WHERE COALESCE(\"__nc_deleted\", 0) = 0",
            quote(&table)
        ),
        [],
        |row| row.get(0),
    )?;
    Ok(serde_json::json!({ "count": count }))
}

pub async fn records_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(model_id): Path<String>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(list_value(&state.db, &model_id, &query)?))
}

pub async fn records_count(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(model_id): Path<String>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(count_value(&state.db, &model_id, &query)?))
}

pub async fn aggregate(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(model_id): Path<String>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(serde_json::json!({})))
}

pub fn get_record_value(database: &Database, model_id: &str, row_id: &str) -> Result<Value> {
    let connection = database.connection()?;
    let table = table_name(&connection, model_id)?;
    let columns = columns(&connection, model_id)?;
    let row = connection
        .query_row(
            &format!(
                "SELECT * FROM {} WHERE \"id\" = ?1 AND COALESCE(\"__nc_deleted\", 0) = 0",
                quote(&table)
            ),
            [row_id],
            row_json,
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Record not found".into()))?;
    let enrichment = load_enrichment(&connection, model_id)?;
    output_row(&connection, row, &columns, &enrichment)
}

pub async fn record_get(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((model_id, row_id)): Path<(String, String)>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(get_record_value(&state.db, &model_id, &row_id)?))
}

fn sql_value(value: &Value) -> SqlValue {
    match value {
        Value::Null => SqlValue::Null,
        Value::Bool(value) => SqlValue::Integer(i64::from(*value)),
        Value::Number(value) if value.is_i64() => SqlValue::Integer(value.as_i64().unwrap()),
        Value::Number(value) if value.is_u64() => SqlValue::Integer(value.as_u64().unwrap() as i64),
        Value::Number(value) => SqlValue::Real(value.as_f64().unwrap_or(0.0)),
        Value::String(value) => SqlValue::Text(value.clone()),
        Value::Array(_) | Value::Object(_) => SqlValue::Text(value.to_string()),
    }
}

fn input_values(body: &Map<String, Value>, columns: &[Value]) -> Result<Vec<(String, SqlValue)>> {
    let mut values = Vec::new();
    for (key, value) in body {
        let Some(column) = columns.iter().find(|column| {
            column["title"].as_str() == Some(key.as_str())
                || column["column_name"].as_str() == Some(key.as_str())
        }) else {
            continue;
        };
        let uidt = column["uidt"].as_str().unwrap_or("");
        if matches!(
            uidt,
            "ID" | "CreatedTime"
                | "LastModifiedTime"
                | "CreatedBy"
                | "LastModifiedBy"
                | "Order"
                | "Deleted"
                | "Meta"
        ) {
            continue;
        }
        if sql_type_is_virtual(uidt) {
            continue;
        }
        let converted = if uidt == "MultiSelect" {
            if let Some(arr) = value.as_array() {
                let joined = arr
                    .iter()
                    .filter_map(Value::as_str)
                    .collect::<Vec<_>>()
                    .join(",");
                SqlValue::Text(joined)
            } else {
                sql_value(value)
            }
        } else {
            sql_value(value)
        };
        values.push((
            column["column_name"].as_str().unwrap().to_string(),
            converted,
        ));
    }
    Ok(values)
}

fn sql_type_is_virtual(uidt: &str) -> bool {
    matches!(
        uidt,
        "Formula"
            | "Rollup"
            | "Lookup"
            | "LinkToAnotherRecord"
            | "Links"
            | "Button"
            | "Barcode"
            | "QrCode"
    )
}

fn single_records(body: &Value) -> Result<(Vec<Map<String, Value>>, bool)> {
    if let Some(object) = body.as_object() {
        return Ok((vec![object.clone()], true));
    }
    if let Some(array) = body.as_array() {
        let mut records = Vec::new();
        for value in array {
            records.push(
                value
                    .as_object()
                    .cloned()
                    .ok_or_else(|| AppError::BadRequest("Each record must be an object".into()))?,
            );
        }
        return Ok((records, false));
    }
    Err(AppError::BadRequest(
        "Record body must be an object or array".into(),
    ))
}

pub fn insert_rows_value(
    database: &Database,
    user: &User,
    model_id: &str,
    body: &Value,
) -> Result<Value> {
    let (records, single) = single_records(body)?;
    let mut connection = database.connection()?;
    let table = table_name(&connection, model_id)?;
    let columns = columns(&connection, model_id)?;
    let enrichment = load_enrichment(&connection, model_id)?;
    let transaction = connection.transaction()?;
    let mut inserted = Vec::new();
    for record in records {
        let mut values = input_values(&record, &columns)?;
        let timestamp = now();
        values.push(("created_at".into(), SqlValue::Text(timestamp.clone())));
        values.push(("updated_at".into(), SqlValue::Text(timestamp)));
        values.push(("created_by".into(), SqlValue::Text(user.id.clone())));
        values.push(("updated_by".into(), SqlValue::Text(user.id.clone())));
        values.push(("nc_row_meta".into(), SqlValue::Text("{}".into())));
        let next_order: f64 = transaction.query_row(
            &format!(
                "SELECT COALESCE(MAX(\"nc_order\"), 0) + 1 FROM {}",
                quote(&table)
            ),
            [],
            |row| row.get(0),
        )?;
        values.push(("nc_order".into(), SqlValue::Real(next_order)));
        let names = values
            .iter()
            .map(|(name, _)| quote(name))
            .collect::<Vec<_>>()
            .join(", ");
        let placeholders = (1..=values.len())
            .map(|index| format!("?{index}"))
            .collect::<Vec<_>>()
            .join(", ");
        let parameters = values
            .iter()
            .map(|(_, value)| value as &dyn ToSql)
            .collect::<Vec<_>>();
        let row = transaction.query_row(
            &format!(
                "INSERT INTO {} ({names}) VALUES ({placeholders}) RETURNING *",
                quote(&table)
            ),
            parameters.as_slice(),
            row_json,
        )?;
        inserted.push(output_row(&transaction, row, &columns, &enrichment)?);
    }
    transaction.commit()?;
    if single {
        Ok(inserted.into_iter().next().unwrap_or(Value::Null))
    } else {
        Ok(Value::Array(inserted))
    }
}

pub async fn records_insert(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(model_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(insert_rows_value(&state.db, &user, &model_id, &body)?))
}

pub fn update_rows_value(
    database: &Database,
    model_id: &str,
    body: &Value,
    row_id_override: Option<&str>,
) -> Result<Value> {
    let (records, single) = single_records(body)?;
    let connection = database.connection()?;
    let table = table_name(&connection, model_id)?;
    let columns = columns(&connection, model_id)?;
    let enrichment = load_enrichment(&connection, model_id)?;
    let mut updated = Vec::new();
    for record in records {
        let override_val = row_id_override.map(|s| {
            s.parse::<i64>()
                .map(|n| json!(n))
                .unwrap_or_else(|_| json!(s))
        });
        let row_id = record
            .get("Id")
            .or_else(|| record.get("id"))
            .or(override_val.as_ref())
            .ok_or_else(|| AppError::BadRequest("Id is required for record update".into()))?;
        let values = input_values(&record, &columns)?;
        let id_value = sql_value(row_id);
        let row = if values.is_empty() {
            connection
                .query_row(
                    &format!("SELECT * FROM {} WHERE \"id\" = ?1", quote(&table)),
                    [&id_value],
                    row_json,
                )
                .optional()?
                .ok_or_else(|| AppError::NotFound("Record not found".into()))?
        } else {
            let assignments = values
                .iter()
                .enumerate()
                .map(|(index, (name, _))| format!("{} = ?{}", quote(name), index + 1))
                .collect::<Vec<_>>()
                .join(", ");
            let mut parameters = values
                .iter()
                .map(|(_, value)| value as &dyn ToSql)
                .collect::<Vec<_>>();
            let timestamp = SqlValue::Text(now());
            parameters.push(&timestamp);
            parameters.push(&id_value);
            connection
                .query_row(
                    &format!(
                        "UPDATE {} SET {assignments}, \"updated_at\" = ?{} WHERE \"id\" = ?{} RETURNING *",
                        quote(&table),
                        values.len() + 1,
                        values.len() + 2
                    ),
                    parameters.as_slice(),
                    row_json,
                )
                .optional()?
                .ok_or_else(|| AppError::NotFound("Record not found".into()))?
        };
        updated.push(output_row(&connection, row, &columns, &enrichment)?);
    }
    if single {
        Ok(updated.into_iter().next().unwrap_or(Value::Null))
    } else {
        Ok(Value::Array(updated))
    }
}

pub async fn records_update(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(model_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(update_rows_value(&state.db, &model_id, &body, None)?))
}

pub async fn record_update_by_id(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((model_id, row_id)): Path<(String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(update_rows_value(
        &state.db,
        &model_id,
        &body,
        Some(&row_id),
    )?))
}

pub fn delete_rows_value(
    database: &Database,
    model_id: &str,
    body: &Value,
    row_id_override: Option<&str>,
) -> Result<Value> {
    let connection = database.connection()?;
    let table = table_name(&connection, model_id)?;
    if let Some(rid) = row_id_override {
        connection.execute(
            &format!(
                "UPDATE {} SET \"__nc_deleted\" = 1 WHERE \"id\" = ?1",
                quote(&table)
            ),
            [rid],
        )?;
        return Ok(Value::Bool(true));
    }
    let (records, _) = single_records(body)?;
    for record in records {
        let row_id = record
            .get("Id")
            .or_else(|| record.get("id"))
            .ok_or_else(|| AppError::BadRequest("Id is required for record delete".into()))?;
        connection.execute(
            &format!(
                "UPDATE {} SET \"__nc_deleted\" = 1 WHERE \"id\" = ?1",
                quote(&table)
            ),
            [sql_value(row_id)],
        )?;
    }
    Ok(Value::Bool(true))
}

pub async fn records_delete(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(model_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(delete_rows_value(&state.db, &model_id, &body, None)?))
}

pub async fn record_delete_by_id(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((model_id, row_id)): Path<(String, String)>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(delete_rows_value(
        &state.db,
        &model_id,
        &Value::Null,
        Some(&row_id),
    )?))
}

pub async fn legacy_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_organization, _base, model_id)): Path<(String, String, String)>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(list_value(&state.db, &model_id, &query)?))
}

pub async fn legacy_view_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_organization, _base, model_id, _view_id)): Path<(String, String, String, String)>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(list_value(&state.db, &model_id, &query)?))
}

pub async fn legacy_count(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_organization, _base, model_id)): Path<(String, String, String)>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(count_value(&state.db, &model_id, &query)?))
}

pub async fn legacy_view_count(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_organization, _base, model_id, _view_id)): Path<(String, String, String, String)>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(count_value(&state.db, &model_id, &query)?))
}

fn model_for_view(connection: &Connection, view_id: &str) -> Result<String> {
    connection
        .query_row(
            "SELECT fk_model_id FROM nc_views_v2 WHERE id = ?1",
            [view_id],
            |row| row.get(0),
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("View not found".into()))
}

pub async fn view_data_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(view_id): Path<String>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    require_view_role(&*state.db.connection()?, &view_id, &user.id)?;
    let model_id = model_for_view(&*state.db.connection()?, &view_id)?;
    Ok(Json(list_value(&state.db, &model_id, &query)?))
}

pub async fn view_data_count(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(view_id): Path<String>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    require_view_role(&*state.db.connection()?, &view_id, &user.id)?;
    let model_id = model_for_view(&*state.db.connection()?, &view_id)?;
    Ok(Json(count_value(&state.db, &model_id, &query)?))
}

fn load_relation(connection: &Connection, link_field_id: &str) -> Result<RelationMeta> {
    let row = connection
        .query_row(
            "SELECT r.fk_column_id, r.fk_related_model_id, r.relation_type, r.direction, r.junction_table, m.table_name AS related_table_name
             FROM nc_col_relations_v2 r
             JOIN nc_models_v2 m ON m.id = r.fk_related_model_id
             WHERE r.fk_column_id = ?1",
            [link_field_id],
            row_json,
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound("Link column not found".into()))?;
    let rel_model_id = row["fk_related_model_id"].as_str().unwrap_or("").to_string();
    let (pv_col, pv_title): (String, String) = connection
        .query_row(
            "SELECT column_name, title FROM nc_columns_v2 WHERE fk_model_id = ?1 AND COALESCE(pv, 0) = 1 LIMIT 1",
            [&rel_model_id],
            |r| Ok((r.get(0)?, r.get(1)?)),
        )
        .optional()?
        .unwrap_or_else(|| ("id".to_string(), "Id".to_string()));
    Ok(RelationMeta {
        fk_related_model_id: rel_model_id,
        relation_type: row["relation_type"].as_str().unwrap_or("hm").to_string(),
        direction: row["direction"].as_str().unwrap_or("parent").to_string(),
        junction_table: row["junction_table"].as_str().unwrap_or("").to_string(),
        related_table_name: row["related_table_name"].as_str().unwrap_or("").to_string(),
        related_pv_col: pv_col,
        related_pv_title: pv_title,
    })
}

fn extract_target_ids(body: &Value) -> Result<Vec<i64>> {
    let items: Vec<&Value> = if let Some(arr) = body.as_array() {
        arr.iter().collect()
    } else if body.is_object() || body.is_i64() || body.is_string() {
        vec![body]
    } else {
        return Err(AppError::BadRequest("Invalid link payload".into()));
    };
    let mut ids = Vec::new();
    for item in items {
        let id_val = if let Some(obj) = item.as_object() {
            obj.get("Id").or_else(|| obj.get("id"))
        } else {
            Some(item)
        };
        if let Some(v) = id_val {
            if let Some(n) = v.as_i64() {
                ids.push(n);
            } else if let Some(s) = v.as_str().and_then(|s| s.parse::<i64>().ok()) {
                ids.push(s);
            }
        }
    }
    Ok(ids)
}

pub fn nested_list_value(
    database: &Database,
    link_field_id: &str,
    row_id: &str,
    query: &HashMap<String, String>,
    exclude_linked: bool,
) -> Result<Value> {
    let connection = database.connection()?;
    let rel = load_relation(&connection, link_field_id)?;
    let src_id: i64 = row_id
        .parse()
        .map_err(|_| AppError::BadRequest("Invalid record id".into()))?;
    let linked = linked_ids(&connection, &rel, src_id)?;
    let linked_set: std::collections::HashSet<i64> = linked.iter().copied().collect();
    let rel_cols = columns(&connection, &rel.fk_related_model_id)?;
    let rel_enrich = load_enrichment(&connection, &rel.fk_related_model_id)?;
    let (limit, offset) = page_size(query);

    let all_rows = query_rows(
        &connection,
        &format!(
            "SELECT * FROM {} WHERE COALESCE(\"__nc_deleted\", 0) = 0 ORDER BY \"nc_order\" ASC, \"id\" ASC",
            quote(&rel.related_table_name)
        ),
        &[],
    )?;
    let search_term = query
        .get("search")
        .or_else(|| query.get("q"))
        .map(|s| s.trim())
        .filter(|s| !s.is_empty());
    let where_raw = query.get("where").map(|s| s.trim()).filter(|s| !s.is_empty());

    let mut enriched_all = Vec::new();
    for r in all_rows {
        let rid = r["id"].as_i64().unwrap_or(0);
        if exclude_linked && linked_set.contains(&rid) {
            continue;
        }
        if !exclude_linked && !linked_set.contains(&rid) {
            continue;
        }
        let enriched = output_row(&connection, r, &rel_cols, &rel_enrich)?;
        if let Some(term) = search_term {
            if !row_matches_search(&enriched, term) {
                continue;
            }
        }
        if let Some(w) = where_raw {
            if !row_matches_where(&enriched, w) {
                continue;
            }
        }
        enriched_all.push(enriched);
    }
    let total = enriched_all.len() as i64;
    let list: Vec<Value> = enriched_all
        .into_iter()
        .skip(offset as usize)
        .take(limit as usize)
        .collect();
    let page = offset / limit + 1;
    let is_last = offset + list.len() as i64 >= total;
    Ok(json!({
        "list": list,
        "pageInfo": {
            "totalRows": total,
            "page": page,
            "pageSize": limit,
            "isFirstPage": offset == 0,
            "isLastPage": is_last
        }
    }))
}

pub async fn links_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((model_id, link_field_id, record_id)): Path<(String, String, String)>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(nested_list_value(
        &state.db,
        &link_field_id,
        &record_id,
        &query,
        false,
    )?))
}

pub fn link_records_value(
    database: &Database,
    link_field_id: &str,
    record_id: &str,
    body: &Value,
    add: bool,
) -> Result<Value> {
    let src_id: i64 = record_id
        .parse()
        .map_err(|_| AppError::BadRequest("Invalid record id".into()))?;
    let target_ids = extract_target_ids(body)?;
    let connection = database.connection()?;
    let rel = load_relation(&connection, link_field_id)?;
    if add {
        if rel.relation_type == "bt" && rel.direction == "child" {
            connection.execute(
                &format!(
                    "DELETE FROM {} WHERE \"child_id\" = ?1",
                    quote(&rel.junction_table)
                ),
                [src_id],
            )?;
        }
        for tid in target_ids {
            let (p_id, c_id) = if rel.direction == "parent" {
                (src_id, tid)
            } else {
                (tid, src_id)
            };
            connection.execute(
                &format!(
                    "INSERT OR IGNORE INTO {} (\"parent_id\", \"child_id\") VALUES (?1, ?2)",
                    quote(&rel.junction_table)
                ),
                params![p_id, c_id],
            )?;
        }
    } else {
        for tid in target_ids {
            let (p_id, c_id) = if rel.direction == "parent" {
                (src_id, tid)
            } else {
                (tid, src_id)
            };
            connection.execute(
                &format!(
                    "DELETE FROM {} WHERE \"parent_id\" = ?1 AND \"child_id\" = ?2",
                    quote(&rel.junction_table)
                ),
                params![p_id, c_id],
            )?;
        }
    }
    Ok(Value::Bool(true))
}

pub async fn links_add(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((model_id, link_field_id, record_id)): Path<(String, String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(link_records_value(
        &state.db,
        &link_field_id,
        &record_id,
        &body,
        true,
    )?))
}

pub async fn links_remove(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((model_id, link_field_id, record_id)): Path<(String, String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(link_records_value(
        &state.db,
        &link_field_id,
        &record_id,
        &body,
        false,
    )?))
}

pub async fn view_data_insert(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(view_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    require_view_role(&*state.db.connection()?, &view_id, &user.id)?;
    let model_id = model_for_view(&*state.db.connection()?, &view_id)?;
    Ok(Json(insert_rows_value(&state.db, &user, &model_id, &body)?))
}

pub async fn view_data_update(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(view_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    require_view_role(&*state.db.connection()?, &view_id, &user.id)?;
    let model_id = model_for_view(&*state.db.connection()?, &view_id)?;
    Ok(Json(update_rows_value(&state.db, &model_id, &body, None)?))
}

pub async fn view_data_delete(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path(view_id): Path<String>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    require_view_role(&*state.db.connection()?, &view_id, &user.id)?;
    let model_id = model_for_view(&*state.db.connection()?, &view_id)?;
    Ok(Json(delete_rows_value(&state.db, &model_id, &body, None)?))
}

pub async fn view_data_get_by_id(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((view_id, row_id)): Path<(String, String)>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    require_view_role(&*state.db.connection()?, &view_id, &user.id)?;
    let model_id = model_for_view(&*state.db.connection()?, &view_id)?;
    Ok(Json(get_record_value(&state.db, &model_id, &row_id)?))
}

pub async fn view_data_update_by_id(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((view_id, row_id)): Path<(String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    require_view_role(&*state.db.connection()?, &view_id, &user.id)?;
    let model_id = model_for_view(&*state.db.connection()?, &view_id)?;
    Ok(Json(update_rows_value(
        &state.db,
        &model_id,
        &body,
        Some(&row_id),
    )?))
}

pub async fn view_data_delete_by_id(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((view_id, row_id)): Path<(String, String)>,
) -> Result<Json<Value>> {
    let user = authenticate(&state, &headers)?;
    require_view_role(&*state.db.connection()?, &view_id, &user.id)?;
    let model_id = model_for_view(&*state.db.connection()?, &view_id)?;
    Ok(Json(delete_rows_value(
        &state.db,
        &model_id,
        &Value::Null,
        Some(&row_id),
    )?))
}

fn resolve_link_col_id(connection: &Connection, model_id: &str, col_key: &str) -> Result<String> {
    connection
        .query_row(
            "SELECT id FROM nc_columns_v2 WHERE fk_model_id = ?1 AND (id = ?2 OR title = ?2 OR column_name = ?2) LIMIT 1",
            params![model_id, col_key],
            |row| row.get(0),
        )
        .optional()?
        .ok_or_else(|| AppError::NotFound(format!("Link column not found: {col_key}")))
}

pub async fn legacy_insert(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id)): Path<(String, String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(insert_rows_value(&state.db, &user, &model_id, &body)?))
}

pub async fn legacy_view_insert(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, _view_id)): Path<(String, String, String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(insert_rows_value(&state.db, &user, &model_id, &body)?))
}

pub async fn legacy_read(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, row_id)): Path<(String, String, String, String)>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(get_record_value(&state.db, &model_id, &row_id)?))
}

pub async fn legacy_view_read(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, _view_id, row_id)): Path<(
        String,
        String,
        String,
        String,
        String,
    )>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(get_record_value(&state.db, &model_id, &row_id)?))
}

pub async fn legacy_update(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, row_id)): Path<(String, String, String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(update_rows_value(
        &state.db,
        &model_id,
        &body,
        Some(&row_id),
    )?))
}

pub async fn legacy_view_update(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, _view_id, row_id)): Path<(
        String,
        String,
        String,
        String,
        String,
    )>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(update_rows_value(
        &state.db,
        &model_id,
        &body,
        Some(&row_id),
    )?))
}

pub async fn legacy_delete(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, row_id)): Path<(String, String, String, String)>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(delete_rows_value(
        &state.db,
        &model_id,
        &Value::Null,
        Some(&row_id),
    )?))
}

pub async fn legacy_view_delete(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, _view_id, row_id)): Path<(
        String,
        String,
        String,
        String,
        String,
    )>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(delete_rows_value(
        &state.db,
        &model_id,
        &Value::Null,
        Some(&row_id),
    )?))
}

pub async fn legacy_exist(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, row_id)): Path<(String, String, String, String)>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(Value::Bool(
        get_record_value(&state.db, &model_id, &row_id).is_ok(),
    )))
}

pub async fn legacy_view_exist(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, _view_id, row_id)): Path<(
        String,
        String,
        String,
        String,
        String,
    )>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(Value::Bool(
        get_record_value(&state.db, &model_id, &row_id).is_ok(),
    )))
}

pub async fn legacy_find_one(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id)): Path<(String, String, String)>,
    Query(mut query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    query.insert("limit".into(), "1".into());
    let res = list_value(&state.db, &model_id, &query)?;
    let first = res["list"]
        .as_array()
        .and_then(|arr| arr.first())
        .cloned()
        .unwrap_or_else(|| json!({}));
    Ok(Json(first))
}

pub async fn legacy_view_find_one(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, _view_id)): Path<(String, String, String, String)>,
    Query(mut query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    query.insert("limit".into(), "1".into());
    let res = list_value(&state.db, &model_id, &query)?;
    let first = res["list"]
        .as_array()
        .and_then(|arr| arr.first())
        .cloned()
        .unwrap_or_else(|| json!({}));
    Ok(Json(first))
}

pub async fn legacy_bulk_insert(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id)): Path<(String, String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    let user = authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(insert_rows_value(&state.db, &user, &model_id, &body)?))
}

pub async fn legacy_bulk_update(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id)): Path<(String, String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(update_rows_value(&state.db, &model_id, &body, None)?))
}

pub async fn legacy_bulk_delete(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id)): Path<(String, String, String)>,
    Json(body): Json<Value>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    Ok(Json(delete_rows_value(&state.db, &model_id, &body, None)?))
}

pub async fn legacy_nested_list(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, row_id, _rel_type, col_key)): Path<(
        String,
        String,
        String,
        String,
        String,
        String,
    )>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    let col_id = resolve_link_col_id(&*state.db.connection()?, &model_id, &col_key)?;
    Ok(Json(nested_list_value(
        &state.db, &col_id, &row_id, &query, false,
    )?))
}

pub async fn legacy_nested_exclude(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, row_id, _rel_type, col_key)): Path<(
        String,
        String,
        String,
        String,
        String,
        String,
    )>,
    Query(query): Query<HashMap<String, String>>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    let col_id = resolve_link_col_id(&*state.db.connection()?, &model_id, &col_key)?;
    Ok(Json(nested_list_value(
        &state.db, &col_id, &row_id, &query, true,
    )?))
}

pub async fn legacy_nested_add(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, row_id, _rel_type, col_key, ref_row_id)): Path<(
        String,
        String,
        String,
        String,
        String,
        String,
        String,
    )>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    let col_id = resolve_link_col_id(&*state.db.connection()?, &model_id, &col_key)?;
    Ok(Json(link_records_value(
        &state.db,
        &col_id,
        &row_id,
        &json!([{ "Id": ref_row_id }]),
        true,
    )?))
}

pub async fn legacy_nested_remove(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Path((_org, _base, model_id, row_id, _rel_type, col_key, ref_row_id)): Path<(
        String,
        String,
        String,
        String,
        String,
        String,
        String,
    )>,
) -> Result<Json<Value>> {
    authenticate_table(&state, &headers, &model_id)?;
    let col_id = resolve_link_col_id(&*state.db.connection()?, &model_id, &col_key)?;
    Ok(Json(link_records_value(
        &state.db,
        &col_id,
        &row_id,
        &json!([{ "Id": ref_row_id }]),
        false,
    )?))
}
