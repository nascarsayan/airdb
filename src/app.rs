use std::sync::Arc;

use axum::{Json, extract::State, http::HeaderMap};
use serde_json::{Value, json};

use crate::{AppState, error::Result};

pub const VERSION: &str = "0.1.0";

pub fn free_plan() -> Value {
    json!({
        "limit_free_workspace": 0,
        "limit_editor": -1,
        "limit_commenter": -1,
        "limit_api_per_second": -1,
        "limit_ai_token": 0,
        "limit_api_call": -1,
        "limit_record": -1,
        "limit_base": -1,
        "limit_external_source": -1,
        "limit_table_per_base": -1,
        "limit_column_per_table": -1,
        "limit_view_per_table": -1,
        "limit_filter_per_view": -1,
        "limit_sort_per_view": -1,
        "limit_workspace": 1,
        "feature_discussion_mode": true,
        "feature_group_by_aggregations": true,
        "feature_webhook_custom_payload": true,
        "feature_view_sections": true,
        "feature_base_sections": true,
        "feature_map_view": true,
        "feature_docs": true,
        "feature_docs_public_share": true,
        "feature_workflows": true,
        "feature_migrate_base_export": true,
        "feature_interfaces": true,
        "feature_ai": false,
        "feature_extensions": false,
        "feature_list_view": false,
        "feature_timeline_view": false,
        "feature_gantt_view": false,
        "feature_ee_core": false
    })
}

pub async fn version() -> Json<Value> {
    Json(json!({ "currentVersion": VERSION, "releaseVersion": null }))
}

pub async fn info(State(state): State<Arc<AppState>>, headers: HeaderMap) -> Result<Json<Value>> {
    let first_user = !state.db.has_users()?;
    let site_url = std::env::var("AIRDB_SITE_URL")
        .or_else(|_| std::env::var("NC_SITE_URL"))
        .ok().unwrap_or_else(|| {
        let host = headers
            .get("host")
            .and_then(|value| value.to_str().ok())
            .unwrap_or("localhost:8080");
        format!("http://{host}")
    });
    Ok(Json(json!({
        "authType": "jwt",
        "baseHasAdmin": !first_user,
        "firstUser": first_user,
        "type": "rest",
        "env": "production",
        "googleAuthEnabled": false,
        "githubAuthEnabled": false,
        "oidcAuthEnabled": false,
        "oidcProviderName": null,
        "oneClick": false,
        "connectToExternalDB": false,
        "version": VERSION,
        "defaultLimit": 25,
        "defaultGroupByLimit": { "limitGroup": 25, "limitRecord": 10 },
        "ncMin": false,
        "teleEnabled": false,
        "globalSearchEnabled": true,
        "errorReportingEnabled": false,
        "sentryEnvironment": null,
        "auditEnabled": true,
        "undoRedoEnabled": false,
        "ncSiteUrl": site_url,
        "ee": false,
        "ncAttachmentFieldSize": 20_971_520,
        "ncMaxAttachmentsAllowed": 10,
        "ncMaxTextLength": 100_000,
        "ncDataImportFileSize": 104_857_600,
        "ncGridMaxSelectionLimit": 1000,
        "ncBulkUpdateUndoLimit": 10_000,
        "isCloud": false,
        "automationLogLevel": "OFF",
        "disableEmailAuth": false,
        "feedEnabled": false,
        "mainSubDomain": "app",
        "dashboardPath": "/",
        "inviteOnlySignup": false,
        "restrictWorkspaceCreation": false,
        "allowEmailSigninWithSso": false,
        "allowReportingAbuse": true,
        "samlProviderName": null,
        "samlAuthEnabled": false,
        "prodReady": true,
        "allowLocalUrl": false,
        "isOnPrem": true,
        "disableSupportChat": true,
        "disableGroupByAggregation": false,
        "disableOnboardingFlow": false,
        "disableTours": false,
        "licenseServerUrl": null,
        "isTrial": false,
        "isTrialExpired": false,
        "iframeWhitelistDomains": [""],
        "defaultWorkspaceId": state.db.default_workspace_id()?,
        "defaultOrgId": null,
        "isAirgapped": false,
        "managedGatewayEnabled": false,
        "seatLimit": null,
        "isPostgres": true,
        "isLicenseKeySetByEnv": false,
        "onPremPlan": free_plan(),
        "onPremPlanTitle": "Free"
    })))
}

pub async fn health(State(state): State<Arc<AppState>>) -> Json<Value> {
    #[cfg(not(target_arch = "wasm32"))]
    let uptime = state.started.elapsed().as_secs_f64();
    #[cfg(target_arch = "wasm32")]
    let uptime = {
        let _ = &state;
        0.0_f64
    };
    Json(json!({
        "message": "OK",
        "timestamp": chrono::Utc::now().timestamp_millis(),
        "uptime": uptime
    }))
}

pub async fn empty_array() -> Json<Value> {
    Json(json!([]))
}

pub async fn empty_list() -> Json<Value> {
    Json(json!({
        "list": [],
        "pageInfo": {
            "totalRows": 0,
            "page": 1,
            "pageSize": 25,
            "isFirstPage": true,
            "isLastPage": true
        }
    }))
}
