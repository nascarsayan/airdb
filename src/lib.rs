#![recursion_limit = "256"]

pub mod app;
pub mod auth;
pub mod db;
pub mod error;
pub mod internal;
pub mod metadata;
pub mod records;
pub mod socket;
#[cfg(not(target_arch = "wasm32"))]
pub mod ui;
#[cfg(target_arch = "wasm32")]
pub mod wasm;

use std::sync::Arc;
#[cfg(not(target_arch = "wasm32"))]
use std::time::Instant;

use axum::{
    Router,
    routing::{get, patch, post},
};

use crate::db::Database;

pub struct AppState {
    pub db: Database,
    pub jwt_secret: String,
    #[cfg(not(target_arch = "wasm32"))]
    pub started: Instant,
}

pub fn routes() -> Router<Arc<AppState>> {
    Router::new()
        .route("/socket.io", get(socket::socket_io).post(socket::socket_io))
        .route(
            "/socket.io/",
            get(socket::socket_io).post(socket::socket_io),
        )
        .route("/license", get(|| async { include_str!("../LICENSE.md") }))
        .route("/notice", get(|| async { include_str!("../NOTICE") }))
        .route("/api/v1/health", get(app::health))
        .route("/api/v1/health/ready", get(app::health))
        .route("/api/v1/version", get(app::version))
        .route("/api/v1/db/meta/nocodb/info", get(app::info))
        .route("/api/v2/meta/nocodb/info", get(app::info))
        .route("/api/v1/meta/nocodb/info", get(app::info))
        .route("/auth/user/signup", post(auth::signup))
        .route("/api/v1/db/auth/user/signup", post(auth::signup))
        .route("/api/v1/auth/user/signup", post(auth::signup))
        .route("/api/v2/auth/user/signup", post(auth::signup))
        .route("/auth/user/signin", post(auth::signin))
        .route("/api/v1/db/auth/user/signin", post(auth::signin))
        .route("/api/v1/auth/user/signin", post(auth::signin))
        .route("/api/v2/auth/user/signin", post(auth::signin))
        .route("/auth/token/refresh", post(auth::refresh))
        .route("/api/v1/db/auth/token/refresh", post(auth::refresh))
        .route("/api/v1/auth/token/refresh", post(auth::refresh))
        .route("/api/v2/auth/token/refresh", post(auth::refresh))
        .route("/auth/user/me", get(auth::me))
        .route("/api/v1/db/auth/user/me", get(auth::me))
        .route("/api/v1/auth/user/me", get(auth::me))
        .route("/api/v2/auth/user/me", get(auth::me))
        .route("/api/v1/auth/user/signout", post(auth::signout))
        .route("/api/v2/auth/user/signout", post(auth::signout))
        .route("/api/v1/workspaces", get(metadata::workspaces_list))
        .route(
            "/api/v1/workspaces/{workspaceId}",
            get(metadata::workspace_get),
        )
        .route(
            "/api/v1/workspaces/{workspaceId}/users",
            get(metadata::workspace_users),
        )
        .route(
            "/api/v1/workspaces/{workspaceId}/bases",
            get(metadata::workspace_bases),
        )
        .route(
            "/api/v2/meta/workspaces/{workspaceId}/integrations",
            get(app::empty_list),
        )
        .route(
            "/api/v1/db/meta/projects",
            get(metadata::bases_list).post(metadata::base_create),
        )
        .route(
            "/api/v1/db/meta/projects/",
            get(metadata::bases_list).post(metadata::base_create),
        )
        .route(
            "/api/v2/meta/bases",
            get(metadata::bases_list).post(metadata::base_create),
        )
        .route(
            "/api/v2/meta/bases/",
            get(metadata::bases_list).post(metadata::base_create),
        )
        .route(
            "/api/v1/db/meta/projects/{baseId}",
            get(metadata::base_get)
                .patch(metadata::base_update)
                .delete(metadata::base_delete),
        )
        .route(
            "/api/v2/meta/bases/{baseId}",
            get(metadata::base_get)
                .patch(metadata::base_update)
                .delete(metadata::base_delete),
        )
        .route(
            "/api/v1/db/meta/projects/{baseId}/users",
            get(metadata::base_users),
        )
        .route(
            "/api/v2/meta/bases/{baseId}/users",
            get(metadata::base_users),
        )
        .route(
            "/api/v1/db/meta/projects/{baseId}/bases",
            get(metadata::sources_list),
        )
        .route(
            "/api/v2/meta/bases/{baseId}/sources",
            get(metadata::sources_list),
        )
        .route(
            "/api/v1/db/meta/projects/{baseId}/tables",
            get(metadata::tables_list_base).post(metadata::table_create_base),
        )
        .route(
            "/api/v2/meta/bases/{baseId}/tables",
            get(metadata::tables_list_base).post(metadata::table_create_base),
        )
        .route(
            "/api/v1/db/meta/projects/{baseId}/{sourceId}/tables",
            get(metadata::tables_list_source).post(metadata::table_create_source),
        )
        .route(
            "/api/v2/meta/bases/{baseId}/{sourceId}/tables",
            get(metadata::tables_list_source).post(metadata::table_create_source),
        )
        .route(
            "/api/v1/db/meta/tables/{tableId}",
            get(metadata::table_get)
                .patch(metadata::table_update)
                .delete(metadata::table_delete),
        )
        .route(
            "/api/v2/meta/tables/{tableId}",
            get(metadata::table_get)
                .patch(metadata::table_update)
                .delete(metadata::table_delete),
        )
        .route(
            "/api/v1/db/meta/tables/{tableId}/columns",
            post(metadata::column_create),
        )
        .route(
            "/api/v2/meta/tables/{tableId}/columns",
            post(metadata::column_create),
        )
        .route(
            "/api/v1/db/meta/columns/{columnId}",
            patch(metadata::column_update).delete(metadata::column_delete),
        )
        .route(
            "/api/v2/meta/columns/{columnId}",
            patch(metadata::column_update).delete(metadata::column_delete),
        )
        .route(
            "/api/v1/db/meta/tables/{tableId}/views",
            get(metadata::views_list),
        )
        .route(
            "/api/v2/meta/tables/{tableId}/views",
            get(metadata::views_list),
        )
        .route(
            "/api/v1/db/meta/views/{viewId}/columns",
            get(metadata::view_columns_list),
        )
        .route(
            "/api/v2/meta/views/{viewId}/columns",
            get(metadata::view_columns_list),
        )
        .route(
            "/api/v1/db/meta/views/{viewId}/filters",
            get(metadata::filters_list),
        )
        .route(
            "/api/v2/meta/views/{viewId}/filters",
            get(metadata::filters_list),
        )
        .route(
            "/api/v1/db/meta/views/{viewId}/sorts",
            get(metadata::sorts_list),
        )
        .route(
            "/api/v2/meta/views/{viewId}/sorts",
            get(metadata::sorts_list),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}",
            get(records::legacy_list).post(records::legacy_insert),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/count",
            get(records::legacy_count),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/find-one",
            get(records::legacy_find_one),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/{rowId}",
            get(records::legacy_read)
                .patch(records::legacy_update)
                .delete(records::legacy_delete),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/{rowId}/exist",
            get(records::legacy_exist),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/{rowId}/{relationType}/{columnName}",
            get(records::legacy_nested_list),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/{rowId}/{relationType}/{columnName}/exclude",
            get(records::legacy_nested_exclude),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/{rowId}/{relationType}/{columnName}/{refRowId}",
            post(records::legacy_nested_add).delete(records::legacy_nested_remove),
        )
        .route(
            "/api/v1/db/data/bulk/{organization}/{baseId}/{modelId}",
            post(records::legacy_bulk_insert)
                .patch(records::legacy_bulk_update)
                .delete(records::legacy_bulk_delete),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/views/{viewId}",
            get(records::legacy_view_list).post(records::legacy_view_insert),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/views/{viewId}/count",
            get(records::legacy_view_count),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/views/{viewId}/find-one",
            get(records::legacy_view_find_one),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/views/{viewId}/{rowId}",
            get(records::legacy_view_read)
                .patch(records::legacy_view_update)
                .delete(records::legacy_view_delete),
        )
        .route(
            "/api/v1/db/data/{organization}/{baseId}/{modelId}/views/{viewId}/{rowId}/exist",
            get(records::legacy_view_exist),
        )
        .route(
            "/data/{viewId}",
            get(records::view_data_list)
                .post(records::view_data_insert)
                .patch(records::view_data_update)
                .delete(records::view_data_delete),
        )
        .route("/data/{viewId}/count", get(records::view_data_count))
        .route(
            "/data/{viewId}/{rowId}",
            get(records::view_data_get_by_id)
                .patch(records::view_data_update_by_id)
                .delete(records::view_data_delete_by_id),
        )
        .route(
            "/api/v2/meta/bases/{baseId}/record-templates/all",
            get(app::empty_array),
        )
        .route(
            "/api/v2/tables/{modelId}/records",
            get(records::records_list)
                .post(records::records_insert)
                .patch(records::records_update)
                .delete(records::records_delete),
        )
        .route(
            "/api/v2/tables/{modelId}/records/count",
            get(records::records_count),
        )
        .route(
            "/api/v2/tables/{modelId}/records/{rowId}",
            get(records::record_get)
                .patch(records::record_update_by_id)
                .delete(records::record_delete_by_id),
        )
        .route(
            "/api/v2/tables/{modelId}/links/{linkFieldId}/records/{recordId}",
            get(records::links_list)
                .post(records::links_add)
                .delete(records::links_remove),
        )
        .route(
            "/api/v2/tables/{modelId}/aggregate",
            get(records::aggregate),
        )
        .route(
            "/api/v2/internal/{workspaceId}/{baseId}",
            get(internal::internal_get)
                .post(internal::internal_post)
                .patch(internal::internal_post)
                .delete(internal::internal_post),
        )
        .route("/api/v1/notifications", get(app::empty_list))
}
