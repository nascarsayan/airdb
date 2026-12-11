CREATE TABLE IF NOT EXISTS nc_store (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nc_users_v2 (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password TEXT,
  firstname TEXT,
  lastname TEXT,
  display_name TEXT,
  roles TEXT,
  token_version TEXT NOT NULL,
  blocked INTEGER NOT NULL DEFAULT 0,
  blocked_reason TEXT,
  meta TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspace (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  meta TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS nc_refresh_tokens (
  id TEXT PRIMARY KEY,
  fk_user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (fk_user_id) REFERENCES nc_users_v2(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nc_bases_v2 (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  prefix TEXT NOT NULL DEFAULT '',
  status TEXT,
  description TEXT,
  meta TEXT,
  color TEXT,
  uuid TEXT,
  password TEXT,
  roles TEXT,
  deleted INTEGER NOT NULL DEFAULT 0,
  is_meta INTEGER NOT NULL DEFAULT 1,
  "order" REAL,
  type TEXT NOT NULL DEFAULT 'database',
  fk_workspace_id TEXT NOT NULL,
  is_snapshot INTEGER NOT NULL DEFAULT 0,
  fk_custom_url_id TEXT,
  version INTEGER NOT NULL DEFAULT 2,
  default_role TEXT,
  auto_update INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (fk_workspace_id) REFERENCES workspace(id)
);

CREATE TABLE IF NOT EXISTS nc_base_users_v2 (
  base_id TEXT NOT NULL,
  fk_user_id TEXT NOT NULL,
  roles TEXT NOT NULL DEFAULT 'owner',
  starred INTEGER,
  pinned INTEGER,
  "order" REAL,
  hidden INTEGER,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (base_id, fk_user_id),
  FOREIGN KEY (base_id) REFERENCES nc_bases_v2(id) ON DELETE CASCADE,
  FOREIGN KEY (fk_user_id) REFERENCES nc_users_v2(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nc_sources_v2 (
  id TEXT PRIMARY KEY,
  base_id TEXT NOT NULL,
  alias TEXT,
  config TEXT,
  is_meta INTEGER NOT NULL DEFAULT 1,
  is_local INTEGER NOT NULL DEFAULT 1,
  is_schema_readonly INTEGER NOT NULL DEFAULT 0,
  is_data_readonly INTEGER NOT NULL DEFAULT 0,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (base_id) REFERENCES nc_bases_v2(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nc_models_v2 (
  id TEXT PRIMARY KEY,
  base_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  table_name TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'table',
  meta TEXT,
  schema TEXT,
  enabled INTEGER NOT NULL DEFAULT 1,
  mm INTEGER NOT NULL DEFAULT 0,
  tags TEXT,
  pinned INTEGER,
  deleted INTEGER,
  "order" REAL,
  description TEXT,
  synced INTEGER NOT NULL DEFAULT 0,
  fk_workspace_id TEXT NOT NULL,
  created_by TEXT,
  owned_by TEXT,
  uuid TEXT,
  password TEXT,
  parent_id TEXT,
  updated_by TEXT,
  has_children INTEGER NOT NULL DEFAULT 0,
  doc_version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (base_id) REFERENCES nc_bases_v2(id) ON DELETE CASCADE,
  FOREIGN KEY (source_id) REFERENCES nc_sources_v2(id)
);

CREATE TABLE IF NOT EXISTS nc_columns_v2 (
  id TEXT PRIMARY KEY,
  base_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  fk_model_id TEXT NOT NULL,
  column_name TEXT NOT NULL,
  title TEXT NOT NULL,
  uidt TEXT NOT NULL,
  dt TEXT NOT NULL,
  pk INTEGER NOT NULL DEFAULT 0,
  pv INTEGER,
  ai INTEGER NOT NULL DEFAULT 0,
  cdf TEXT,
  rqd INTEGER NOT NULL DEFAULT 0,
  system INTEGER NOT NULL DEFAULT 0,
  "order" REAL,
  meta TEXT,
  col_options TEXT,
  readonly INTEGER NOT NULL DEFAULT 0,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (fk_model_id) REFERENCES nc_models_v2(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nc_views_v2 (
  id TEXT PRIMARY KEY,
  base_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  fk_model_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  type INTEGER NOT NULL DEFAULT 3,
  lock_type TEXT NOT NULL DEFAULT 'collaborative',
  uuid TEXT,
  password TEXT,
  "order" REAL,
  meta TEXT,
  created_by TEXT,
  owned_by TEXT,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (fk_model_id) REFERENCES nc_models_v2(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nc_view_columns_v2 (
  id TEXT PRIMARY KEY,
  base_id TEXT NOT NULL,
  source_id TEXT NOT NULL,
  fk_view_id TEXT NOT NULL,
  fk_column_id TEXT NOT NULL,
  show INTEGER NOT NULL DEFAULT 1,
  "order" REAL,
  width TEXT,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (fk_view_id) REFERENCES nc_views_v2(id) ON DELETE CASCADE,
  FOREIGN KEY (fk_column_id) REFERENCES nc_columns_v2(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS nc_filter_exp_v2 (
  id TEXT PRIMARY KEY,
  base_id TEXT NOT NULL,
  fk_view_id TEXT,
  fk_parent_id TEXT,
  fk_column_id TEXT,
  logical_op TEXT,
  comparison_op TEXT,
  value TEXT,
  is_group INTEGER NOT NULL DEFAULT 0,
  "order" REAL,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS nc_sort_v2 (
  id TEXT PRIMARY KEY,
  base_id TEXT NOT NULL,
  fk_view_id TEXT NOT NULL,
  fk_column_id TEXT NOT NULL,
  direction TEXT NOT NULL DEFAULT 'asc',
  "order" REAL,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS nc_col_relations_v2 (
  id TEXT PRIMARY KEY,
  fk_column_id TEXT NOT NULL UNIQUE,
  fk_related_model_id TEXT NOT NULL,
  relation_type TEXT NOT NULL,
  direction TEXT NOT NULL,
  fk_relation_column_id TEXT NOT NULL,
  fk_parent_model_id TEXT NOT NULL,
  fk_child_model_id TEXT NOT NULL,
  junction_table TEXT NOT NULL,
  base_id TEXT NOT NULL,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS nc_col_lookup_v2 (
  id TEXT PRIMARY KEY,
  fk_column_id TEXT NOT NULL UNIQUE,
  fk_relation_column_id TEXT NOT NULL,
  fk_lookup_column_id TEXT NOT NULL,
  base_id TEXT NOT NULL,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS nc_col_rollup_v2 (
  id TEXT PRIMARY KEY,
  fk_column_id TEXT NOT NULL UNIQUE,
  fk_relation_column_id TEXT NOT NULL,
  fk_rollup_column_id TEXT NOT NULL,
  rollup_function TEXT NOT NULL,
  base_id TEXT NOT NULL,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS nc_models_base_idx ON nc_models_v2(base_id, deleted);
CREATE INDEX IF NOT EXISTS nc_columns_model_idx ON nc_columns_v2(fk_model_id, "order");
CREATE INDEX IF NOT EXISTS nc_views_model_idx ON nc_views_v2(fk_model_id, "order");
