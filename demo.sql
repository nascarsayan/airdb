PRAGMA foreign_keys=OFF;
BEGIN TRANSACTION;
CREATE TABLE nc_store (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO nc_store VALUES('jwt_secret','f1680f711c39fcba83e41ffd12a5c81d7d3ff3a6dabcb2517a6bf0adc2cb7290','2026-12-11 04:34:45','2026-12-11 04:34:45');
INSERT INTO nc_store VALUES('default_workspace_id','ws5rtbnp','2026-12-11 04:34:45','2026-12-11 04:34:45');
CREATE TABLE nc_users_v2 (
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
INSERT INTO nc_users_v2 VALUES('utd8y6cv6wre15pw','admin@example.com','$argon2id$v=19$m=19456,t=2,p=1$xGC8X6Foj4iBT1g/Ay6dxg$Y4zjgijbOg8ggcL9O9n3wkV/EuSonhlZtm84+4RUo2o','Demo','Admin',NULL,'super','538d67a45f3f91df5fc68089a6633c7f3ca65c60a35f5124ee7ecb04e1135bf2',0,NULL,NULL,'2026-12-11 04:34:46.324+00:00','2026-12-11 04:34:46.324+00:00');
CREATE TABLE workspace (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  meta TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
INSERT INTO workspace VALUES('ws5rtbnp','Default Workspace','{}','2026-12-11 04:34:45.292+00:00','2026-12-11 04:34:45.292+00:00');
CREATE TABLE nc_refresh_tokens (
  id TEXT PRIMARY KEY,
  fk_user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (fk_user_id) REFERENCES nc_users_v2(id) ON DELETE CASCADE
);
INSERT INTO nc_refresh_tokens VALUES('r4rh8zhzpano908q','utd8y6cv6wre15pw','92283c3ddf8c1c8467415c8298b896eea93a17ebd2eb32a113c1e327fb7951d6','2026-12-18T04:34:46.325135+00:00','2026-12-11 04:34:46.325+00:00');
INSERT INTO nc_refresh_tokens VALUES('rm7a8ohiq12un0ec','utd8y6cv6wre15pw','b4ec864b7dc6fdb262f3833b9179f06b459f177f95a1a9da5fe5bba93262d78f','2026-12-18T04:34:46.646264+00:00','2026-12-11 04:34:46.646+00:00');
CREATE TABLE nc_bases_v2 (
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
INSERT INTO nc_bases_v2 VALUES('pc05wrgc47mnq2t5','Enterprise Operations Hub','',NULL,NULL,'{"iconColor":"#36BFFF"}',NULL,NULL,NULL,NULL,0,1,1.0,'database','ws5rtbnp',0,NULL,2,NULL,1,'2026-12-11 04:34:46.653+00:00','2026-12-11 04:34:46.653+00:00');
CREATE TABLE nc_base_users_v2 (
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
INSERT INTO nc_base_users_v2 VALUES('pc05wrgc47mnq2t5','utd8y6cv6wre15pw','owner',NULL,NULL,NULL,NULL,'ws5rtbnp','2026-12-11 04:34:46.653+00:00','2026-12-11 04:34:46.653+00:00');
CREATE TABLE nc_sources_v2 (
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
INSERT INTO nc_sources_v2 VALUES('bi5gi6c7a5cgb983','pc05wrgc47mnq2t5','Local',NULL,1,1,0,0,'ws5rtbnp','2026-12-11 04:34:46.653+00:00','2026-12-11 04:34:46.653+00:00');
CREATE TABLE nc_models_v2 (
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
INSERT INTO nc_models_v2 VALUES('mb6bluv9tcevshgm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_mb6bluv9tcevshgm','Departments','table',NULL,NULL,1,0,NULL,NULL,NULL,1.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_models_v2 VALUES('m5fwnmeiuklyxba2','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_m5fwnmeiuklyxba2','Employees','table',NULL,NULL,1,0,NULL,NULL,NULL,2.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_models_v2 VALUES('mso8e8y3yydxc9aj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_mso8e8y3yydxc9aj','Clients','table',NULL,NULL,1,0,NULL,NULL,NULL,3.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_models_v2 VALUES('mphivvqznk5lnsam','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_mphivvqznk5lnsam','Contracts','table',NULL,NULL,1,0,NULL,NULL,NULL,4.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_models_v2 VALUES('m93nw1p9555v0y9w','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_m93nw1p9555v0y9w','Projects','table',NULL,NULL,1,0,NULL,NULL,NULL,5.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_models_v2 VALUES('me1hq6kozbs9bz2j','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_me1hq6kozbs9bz2j','Project_Assignments','table',NULL,NULL,1,0,NULL,NULL,NULL,6.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_models_v2 VALUES('mfy076d09iledabx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_mfy076d09iledabx','Tasks','table',NULL,NULL,1,0,NULL,NULL,NULL,7.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_models_v2 VALUES('mk1z1m2i9feqf6fw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_mk1z1m2i9feqf6fw','Products','table',NULL,NULL,1,0,NULL,NULL,NULL,8.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_models_v2 VALUES('ml4fw90skive56gm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_ml4fw90skive56gm','Invoices','table',NULL,NULL,1,0,NULL,NULL,NULL,9.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_models_v2 VALUES('mic1q35ho6m82bfu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_mic1q35ho6m82bfu','Invoice_Line_Items','table',NULL,NULL,1,0,NULL,NULL,NULL,10.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_models_v2 VALUES('m1zcu8g2xpv8h6fn','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','nc_m1zcu8g2xpv8h6fn','Support_Tickets','table',NULL,NULL,1,0,NULL,NULL,NULL,11.0,NULL,0,'ws5rtbnp','utd8y6cv6wre15pw',NULL,NULL,NULL,NULL,NULL,0,1,'2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
CREATE TABLE nc_columns_v2 (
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
INSERT INTO nc_columns_v2 VALUES('cb9j7b3ra3x7e47a','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cjciydant891zoqm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('comc5t4j4ae5ys3i','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cpwktregqpd4heg8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('ce6ifhi26t6pvom6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('crcxsjob36z4drtd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cgt92khfg1arfc5a','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cnx936kdjmbg3gpw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cn6ih4ssvrryt7vm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Name','Name','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cv847t3zgm9mr3x6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Code','Code','SingleLineText','TEXT',0,NULL,0,NULL,0,0,10.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cl7ffhx6lps36uas','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Cost_Center','Cost_Center','SingleLineText','TEXT',0,NULL,0,NULL,0,0,11.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cdesej105xlhnzkw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Annual_Budget','Annual_Budget','Currency','REAL',0,NULL,0,NULL,0,0,12.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('ck4al8spxejo044e','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Headcount_Cap','Headcount_Cap','Number','INTEGER',0,NULL,0,NULL,0,0,13.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('ca2osx7yvmiji6n6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Region','Region','SingleSelect','TEXT',0,NULL,0,NULL,0,0,14.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"ca2osx7yvmiji6n6","fk_workspace_id":"ws5rtbnp","id":"s57ru525lm9968dj","order":1,"title":"North America"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"ca2osx7yvmiji6n6","fk_workspace_id":"ws5rtbnp","id":"scklpgdzqxkyjp7j","order":2,"title":"EMEA"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"ca2osx7yvmiji6n6","fk_workspace_id":"ws5rtbnp","id":"sqrowerg815olnyj","order":3,"title":"APAC"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"ca2osx7yvmiji6n6","fk_workspace_id":"ws5rtbnp","id":"svz7chlx7ietkmjw","order":4,"title":"Global"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_columns_v2 VALUES('cugd0pz9py5gdf0u','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('chicdpnfrflizfnb','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('c7nz7j16jm1qtae4','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('cbe2ujnwmwvan9v9','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('ctj6v6desnrpvdyk','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('cv9o9vqaoeoyvxfm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('c4f4pfctgte5olzt','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('c9oepmr1cd38a11k','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('c2s8d6tj8wh9mk1n','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Full_Name','Full_Name','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('crtczk95ayat6mt1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Email','Email','Email','TEXT',0,NULL,0,NULL,0,0,10.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('c4b6an9ru8j1lpi6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Role','Role','SingleSelect','TEXT',0,NULL,0,NULL,0,0,11.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"solqovhva7gxwbeq","order":1,"title":"VP"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"s3dodim7apnxyc0u","order":2,"title":"Director"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"s9ay3w9h3d5n8z2d","order":3,"title":"Engineering Manager"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"s5sarkify84ic6da","order":4,"title":"Staff Engineer"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"s7g4uxapt1xkfud2","order":5,"title":"Senior Engineer"},{"base_id":"pc05wrgc47mnq2t5","color":"#fee2d5","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"sjet857uzgq6obdo","order":6,"title":"Product Manager"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffdce5","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"s4x8g0rzso4ew0ps","order":7,"title":"Designer"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffdaf6","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"s7dkx6quvu93yyxj","order":8,"title":"SRE"},{"base_id":"pc05wrgc47mnq2t5","color":"#ede2fe","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"sh32clkoe5kwrisa","order":9,"title":"Solutions Architect"},{"base_id":"pc05wrgc47mnq2t5","color":"#eeeeee","fk_column_id":"c4b6an9ru8j1lpi6","fk_workspace_id":"ws5rtbnp","id":"s8152n22769au0ok","order":10,"title":"Account Executive"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('cqoz8w78o15yyxt1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Level','Level','SingleSelect','TEXT',0,NULL,0,NULL,0,0,12.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cqoz8w78o15yyxt1","fk_workspace_id":"ws5rtbnp","id":"s8qgvnncnn28re2r","order":1,"title":"L3"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cqoz8w78o15yyxt1","fk_workspace_id":"ws5rtbnp","id":"svaantpp645fob39","order":2,"title":"L4"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cqoz8w78o15yyxt1","fk_workspace_id":"ws5rtbnp","id":"s5zvwlrigz7cx4gc","order":3,"title":"L5"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"cqoz8w78o15yyxt1","fk_workspace_id":"ws5rtbnp","id":"sxukhcsqo2kb3e1i","order":4,"title":"L6"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"cqoz8w78o15yyxt1","fk_workspace_id":"ws5rtbnp","id":"s8e8q7kc08wvlqob","order":5,"title":"L7"},{"base_id":"pc05wrgc47mnq2t5","color":"#fee2d5","fk_column_id":"cqoz8w78o15yyxt1","fk_workspace_id":"ws5rtbnp","id":"s7xrvbhea40g0ceg","order":6,"title":"L8"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('c7s1y9wqk7muqn28','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Annual_Salary','Annual_Salary','Currency','REAL',0,NULL,0,NULL,0,0,13.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('cqde90sli6u9vkez','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Hire_Date','Hire_Date','Date','TEXT',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('ce401gzg8di28jwx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Active','Active','Checkbox','INTEGER',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('c673ltbbadn9qcfa','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Skills','Skills','MultiSelect','TEXT',0,NULL,0,NULL,0,0,16.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"sxv12t3vkxrklgh4","order":1,"title":"Python"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"s2njzpxpwdirptbj","order":2,"title":"TypeScript"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"sosweg50bg2tmdgb","order":3,"title":"Go"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"sq8n10l789zv6lm6","order":4,"title":"PostgreSQL"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"sox042fp39j1hvch","order":5,"title":"Kubernetes"},{"base_id":"pc05wrgc47mnq2t5","color":"#fee2d5","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"sbza2aox51wo8zdp","order":6,"title":"React"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffdce5","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"sy3ao80nm9b42i5f","order":7,"title":"Terraform"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffdaf6","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"sl53plrnf1hwr5ld","order":8,"title":"Distributed Systems"},{"base_id":"pc05wrgc47mnq2t5","color":"#ede2fe","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"susnzbjy55712chf","order":9,"title":"ML/AI"},{"base_id":"pc05wrgc47mnq2t5","color":"#eeeeee","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"sakbvjtefr5ddmr6","order":10,"title":"Product Strategy"},{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"c673ltbbadn9qcfa","fk_workspace_id":"ws5rtbnp","id":"s1q5jbfesu1tts3f","order":11,"title":"Figma"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_columns_v2 VALUES('ccf8e7kjuut8zk4e','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c5ignifwv4vj2iu5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c5wuc7phiispzu3h','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('cl9x5ixermlpicla','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('cvsxh6sh81257gsl','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('cvqqe7m2sbrak77b','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('cadg2ek9wbhjf62n','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('cv6bhv5es1cg7lrf','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c00v8gw1ic52kifx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Company_Name','Company_Name','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c4hnm0krlr48sjz3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Industry','Industry','SingleSelect','TEXT',0,NULL,0,NULL,0,0,10.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"c4hnm0krlr48sjz3","fk_workspace_id":"ws5rtbnp","id":"sbx21kp6v9j7bnjf","order":1,"title":"FinTech"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"c4hnm0krlr48sjz3","fk_workspace_id":"ws5rtbnp","id":"socdrpxt5gios0wb","order":2,"title":"HealthTech"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"c4hnm0krlr48sjz3","fk_workspace_id":"ws5rtbnp","id":"s1yfu0bfyme2xnd2","order":3,"title":"E-Commerce"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"c4hnm0krlr48sjz3","fk_workspace_id":"ws5rtbnp","id":"sjt3uuus1xknhkt9","order":4,"title":"AI/ML"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"c4hnm0krlr48sjz3","fk_workspace_id":"ws5rtbnp","id":"suawftlqr392y5uf","order":5,"title":"Logistics"},{"base_id":"pc05wrgc47mnq2t5","color":"#fee2d5","fk_column_id":"c4hnm0krlr48sjz3","fk_workspace_id":"ws5rtbnp","id":"skht7rky356z8d8p","order":6,"title":"Enterprise SaaS"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffdce5","fk_column_id":"c4hnm0krlr48sjz3","fk_workspace_id":"ws5rtbnp","id":"szgw0vd33c2pvryq","order":7,"title":"Cybersecurity"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('cyeckbyu5h7kitsm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Tier','Tier','SingleSelect','TEXT',0,NULL,0,NULL,0,0,11.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cyeckbyu5h7kitsm","fk_workspace_id":"ws5rtbnp","id":"sse4n2qexreqznyh","order":1,"title":"Strategic"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cyeckbyu5h7kitsm","fk_workspace_id":"ws5rtbnp","id":"s9n99jbanduiaig9","order":2,"title":"Enterprise"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cyeckbyu5h7kitsm","fk_workspace_id":"ws5rtbnp","id":"swu8bsd0nmwyra8f","order":3,"title":"Growth"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c9vk7o89jyjl6j7e','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Website','Website','URL','TEXT',0,NULL,0,NULL,0,0,12.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c3ffphbpypxwa3v3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Primary_Contact','Primary_Contact','SingleLineText','TEXT',0,NULL,0,NULL,0,0,13.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('cnn7gap9pfmik3mk','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Contact_Email','Contact_Email','Email','TEXT',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c72txre7k91f1ozj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','ARR','ARR','Currency','REAL',0,NULL,0,NULL,0,0,15.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c2g2e3m7wqdwlfvd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','NPS_Rating','NPS_Rating','Rating','REAL',0,NULL,0,NULL,0,0,16.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('civ5zp57bnopo7fa','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Region','Region','SingleSelect','TEXT',0,NULL,0,NULL,0,0,17.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"civ5zp57bnopo7fa","fk_workspace_id":"ws5rtbnp","id":"s746bucswxo4j0tp","order":1,"title":"North America"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"civ5zp57bnopo7fa","fk_workspace_id":"ws5rtbnp","id":"smrafgw49rw45ym9","order":2,"title":"EMEA"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"civ5zp57bnopo7fa","fk_workspace_id":"ws5rtbnp","id":"sact32qewpy72ftb","order":3,"title":"APAC"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_columns_v2 VALUES('c7mgmo1qezfzit4x','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('c4qykfgwl07r2m8a','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('c9ef7tie54941kgu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('c3iy6n38mbuzehd0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('ctppjj3643drvx7c','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('ciu7x2of1c5ocw7h','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('csghzenhpx193e4w','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('cuppo6s6l72ssurc','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('cthvqtma8x5ly6yj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Contract_Code','Contract_Code','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('ct62vx113hp5pm07','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Status','Status','SingleSelect','TEXT',0,NULL,0,NULL,0,0,10.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"ct62vx113hp5pm07","fk_workspace_id":"ws5rtbnp","id":"sy1u3gate6jw85yj","order":1,"title":"Draft"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"ct62vx113hp5pm07","fk_workspace_id":"ws5rtbnp","id":"sq3enxkj2jka9ae6","order":2,"title":"Active"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"ct62vx113hp5pm07","fk_workspace_id":"ws5rtbnp","id":"sdg1zu4c17v1ppbm","order":3,"title":"Renewal_Pending"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"ct62vx113hp5pm07","fk_workspace_id":"ws5rtbnp","id":"scpthg6h5ukvrun4","order":4,"title":"Expired"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('ciljts1ze8oy7l0y','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','SLA_Tier','SLA_Tier','SingleSelect','TEXT',0,NULL,0,NULL,0,0,11.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"ciljts1ze8oy7l0y","fk_workspace_id":"ws5rtbnp","id":"sqewv5s7l9073c38","order":1,"title":"Platinum_99.99%"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"ciljts1ze8oy7l0y","fk_workspace_id":"ws5rtbnp","id":"seano34c81nhsi4i","order":2,"title":"Gold_99.95%"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"ciljts1ze8oy7l0y","fk_workspace_id":"ws5rtbnp","id":"sydsp7zwd6hqqeku","order":3,"title":"Silver_99.9%"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('c8glb6jc5fzbxo41','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Start_Date','Start_Date','Date','TEXT',0,NULL,0,NULL,0,0,12.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('cht5emmo99bqoi69','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','End_Date','End_Date','Date','TEXT',0,NULL,0,NULL,0,0,13.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('c2o6ueargpbb1804','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Total_Value','Total_Value','Currency','REAL',0,NULL,0,NULL,0,0,14.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('cqljtp17cswem0lm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Auto_Renew','Auto_Renew','Checkbox','INTEGER',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_columns_v2 VALUES('cj6h3tadktln7p2o','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('cabw4y2nd5oid8xx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('cdjuubh4yy8gjiwe','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('c5q8fc6gru4sgr04','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('ck8cxjadk7qfsocv','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('cb1zk042h434gijd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('c5k98u0k4sg0nihw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('cx5b3174burp9ark','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('crcb5ians2nvj794','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Project_Name','Project_Name','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('cy1ks1jq7yiqa0tt','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Code','Code','SingleLineText','TEXT',0,NULL,0,NULL,0,0,10.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('ccxffcxh36w1mrmj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Status','Status','SingleSelect','TEXT',0,NULL,0,NULL,0,0,11.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"ccxffcxh36w1mrmj","fk_workspace_id":"ws5rtbnp","id":"s8eejzgp6jtn8h1l","order":1,"title":"Planning"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"ccxffcxh36w1mrmj","fk_workspace_id":"ws5rtbnp","id":"snj2adrn2mazqg3h","order":2,"title":"Active"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"ccxffcxh36w1mrmj","fk_workspace_id":"ws5rtbnp","id":"s2pu6bd8my6o1rg0","order":3,"title":"At_Risk"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"ccxffcxh36w1mrmj","fk_workspace_id":"ws5rtbnp","id":"seso2i4mkd992w82","order":4,"title":"On_Hold"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"ccxffcxh36w1mrmj","fk_workspace_id":"ws5rtbnp","id":"s06ouidfpzqor4kv","order":5,"title":"Completed"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('cm8bgfm8anu7ih86','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Priority','Priority','SingleSelect','TEXT',0,NULL,0,NULL,0,0,12.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cm8bgfm8anu7ih86","fk_workspace_id":"ws5rtbnp","id":"skg3s72vvpdoh95b","order":1,"title":"P0_Critical"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cm8bgfm8anu7ih86","fk_workspace_id":"ws5rtbnp","id":"st41a8cw3fsa0jn7","order":2,"title":"P1_High"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cm8bgfm8anu7ih86","fk_workspace_id":"ws5rtbnp","id":"sh63lpea21y8d6xa","order":3,"title":"P2_Medium"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"cm8bgfm8anu7ih86","fk_workspace_id":"ws5rtbnp","id":"skyuvr9jdtcx94j1","order":4,"title":"P3_Low"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('c0m0nttt6ou9d0jq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Start_Date','Start_Date','Date','TEXT',0,NULL,0,NULL,0,0,13.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('cpf9omokf7crj8xw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Target_Date','Target_Date','Date','TEXT',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('ch010zbs563ryy6s','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Budget','Budget','Currency','REAL',0,NULL,0,NULL,0,0,15.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('chfm1gackhcywqeo','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Completion_Pct','Completion_Pct','Percent','REAL',0,NULL,0,NULL,0,0,16.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_columns_v2 VALUES('ctqpx90xkbg8ij1o','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('c1bapyrl3y5028s0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('crcftfjygqotkqro','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('ckyizgjz9f1jtaad','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('caakipq3be9ys3ft','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('cfe7f2vognxfg521','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('cl6syxg64x7hp51f','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('ccodczd82mmkf247','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('cj4mczftcxlidkv0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','Assignment_Key','Assignment_Key','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('cytbnzsqn2918htg','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','Role_On_Project','Role_On_Project','SingleSelect','TEXT',0,NULL,0,NULL,0,0,10.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cytbnzsqn2918htg","fk_workspace_id":"ws5rtbnp","id":"slojoay4y1to541q","order":1,"title":"Tech_Lead"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cytbnzsqn2918htg","fk_workspace_id":"ws5rtbnp","id":"svepf7g9fp63mf9u","order":2,"title":"Backend_Eng"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cytbnzsqn2918htg","fk_workspace_id":"ws5rtbnp","id":"sjwl8ty6bnfi79ph","order":3,"title":"Frontend_Eng"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"cytbnzsqn2918htg","fk_workspace_id":"ws5rtbnp","id":"sdwrrvqewsx6ck3p","order":4,"title":"Infra_SRE"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"cytbnzsqn2918htg","fk_workspace_id":"ws5rtbnp","id":"swot6q17mrs5pg11","order":5,"title":"PM"},{"base_id":"pc05wrgc47mnq2t5","color":"#fee2d5","fk_column_id":"cytbnzsqn2918htg","fk_workspace_id":"ws5rtbnp","id":"sp2wb53kkpzwg1dt","order":6,"title":"QA_Lead"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffdce5","fk_column_id":"cytbnzsqn2918htg","fk_workspace_id":"ws5rtbnp","id":"snjufzyxcqyhxz28","order":7,"title":"Architect"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('ci3uiof6mwmyrdmc','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','Allocation_Pct','Allocation_Pct','Percent','REAL',0,NULL,0,NULL,0,0,11.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('cgg104qad8yc059t','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','Hourly_Rate','Hourly_Rate','Currency','REAL',0,NULL,0,NULL,0,0,12.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('c6yhb2jnshcymtc0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','Billable','Billable','Checkbox','INTEGER',0,NULL,0,NULL,0,0,13.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_columns_v2 VALUES('cvhgzj9ffeoddnfk','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cf75godaabyyfz7v','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cm2g4rjkcla2dc7i','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('chs5rvu2v1zwm93w','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cllvtxgl5lk1g9v0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cngflh9s74dyx8b4','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('c75000v1rlxjtv0s','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('c3n8gwl4727dlwwm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('c3yfyfi5zburo3i3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Title','Title','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('caehkp4oy1o5bmhh','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Status','Status','SingleSelect','TEXT',0,NULL,0,NULL,0,0,10.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"caehkp4oy1o5bmhh","fk_workspace_id":"ws5rtbnp","id":"sj50m605xln2667p","order":1,"title":"Backlog"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"caehkp4oy1o5bmhh","fk_workspace_id":"ws5rtbnp","id":"sddpj8usfw3ukirx","order":2,"title":"Todo"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"caehkp4oy1o5bmhh","fk_workspace_id":"ws5rtbnp","id":"sjr9975e9e744y0s","order":3,"title":"In_Progress"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"caehkp4oy1o5bmhh","fk_workspace_id":"ws5rtbnp","id":"slg27rcw83lkopux","order":4,"title":"In_Review"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"caehkp4oy1o5bmhh","fk_workspace_id":"ws5rtbnp","id":"s4f834wzrgpbi7q9","order":5,"title":"Blocked"},{"base_id":"pc05wrgc47mnq2t5","color":"#fee2d5","fk_column_id":"caehkp4oy1o5bmhh","fk_workspace_id":"ws5rtbnp","id":"s4fwwphgganlla2e","order":6,"title":"Done"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cnedzo5cdr26iyf6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Priority','Priority','SingleSelect','TEXT',0,NULL,0,NULL,0,0,11.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cnedzo5cdr26iyf6","fk_workspace_id":"ws5rtbnp","id":"sez22w31gtruao7b","order":1,"title":"Urgent"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cnedzo5cdr26iyf6","fk_workspace_id":"ws5rtbnp","id":"s1oatu65sx4q2rk8","order":2,"title":"High"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cnedzo5cdr26iyf6","fk_workspace_id":"ws5rtbnp","id":"s7n09c8klia792vm","order":3,"title":"Medium"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"cnedzo5cdr26iyf6","fk_workspace_id":"ws5rtbnp","id":"s31mchca8hv035ja","order":4,"title":"Low"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('civ8f59btzqaqey6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Story_Points','Story_Points','Number','INTEGER',0,NULL,0,NULL,0,0,12.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cvpdi9msc7xn826k','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Estimated_Hours','Estimated_Hours','Decimal','REAL',0,NULL,0,NULL,0,0,13.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cjyl0ml12f62ixfe','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Actual_Hours','Actual_Hours','Decimal','REAL',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cjmhnw517z1bkyne','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Due_Date','Due_Date','Date','TEXT',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('cxr01egcgxs4xa5p','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Tags','Tags','MultiSelect','TEXT',0,NULL,0,NULL,0,0,16.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cxr01egcgxs4xa5p","fk_workspace_id":"ws5rtbnp","id":"s2bnyyicaf00pqmu","order":1,"title":"Backend"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cxr01egcgxs4xa5p","fk_workspace_id":"ws5rtbnp","id":"sx2cvgr3bydkpzeh","order":2,"title":"Frontend"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cxr01egcgxs4xa5p","fk_workspace_id":"ws5rtbnp","id":"soxtiggx2cdyfb2k","order":3,"title":"Infra"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"cxr01egcgxs4xa5p","fk_workspace_id":"ws5rtbnp","id":"sn7zitvo7l3ryrd1","order":4,"title":"Security"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"cxr01egcgxs4xa5p","fk_workspace_id":"ws5rtbnp","id":"ssgatctnwq25ca3p","order":5,"title":"Bug"},{"base_id":"pc05wrgc47mnq2t5","color":"#fee2d5","fk_column_id":"cxr01egcgxs4xa5p","fk_workspace_id":"ws5rtbnp","id":"s4fme0mfcn3bmg86","order":6,"title":"Feature"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffdce5","fk_column_id":"cxr01egcgxs4xa5p","fk_workspace_id":"ws5rtbnp","id":"s0axos7kyoy7cjhs","order":7,"title":"TechDebt"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffdaf6","fk_column_id":"cxr01egcgxs4xa5p","fk_workspace_id":"ws5rtbnp","id":"sqtryu4g02i9qt0v","order":8,"title":"Performance"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_columns_v2 VALUES('ch4uohu8hhmmymgz','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cyhdb3ja1m237c7w','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cr23mycj4b6e3rjm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cnyrebcwvepdoffi','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cvgog6fb23qd0ytv','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('c2z6gz5wgk8dxt37','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cpr1xsytfvoqv9e5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cwa0ilej9m6wiznq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('chsp07ge94302vyr','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','SKU','SKU','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('c2udc3b7301ty322','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','Product_Name','Product_Name','SingleLineText','TEXT',0,NULL,0,NULL,0,0,10.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cn5a12ancsqkh0ii','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','Category','Category','SingleSelect','TEXT',0,NULL,0,NULL,0,0,11.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cn5a12ancsqkh0ii","fk_workspace_id":"ws5rtbnp","id":"se6moo4nv4qj5k0h","order":1,"title":"Cloud_Platform"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cn5a12ancsqkh0ii","fk_workspace_id":"ws5rtbnp","id":"sqix1szpdu5vhkje","order":2,"title":"API_Addon"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cn5a12ancsqkh0ii","fk_workspace_id":"ws5rtbnp","id":"srdqnhzea4w5xfwa","order":3,"title":"Support_Pack"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"cn5a12ancsqkh0ii","fk_workspace_id":"ws5rtbnp","id":"sxl473vuou1ajh5j","order":4,"title":"Security_Suite"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"cn5a12ancsqkh0ii","fk_workspace_id":"ws5rtbnp","id":"s7ugclhxuto4rb71","order":5,"title":"Consulting_Pack"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cf8ofb0s692mb00w','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','Unit_Price','Unit_Price','Currency','REAL',0,NULL,0,NULL,0,0,12.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cnci6u1bnanaz9vn','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','Billing_Cycle','Billing_Cycle','SingleSelect','TEXT',0,NULL,0,NULL,0,0,13.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cnci6u1bnanaz9vn","fk_workspace_id":"ws5rtbnp","id":"skefkfdslnluwbif","order":1,"title":"Monthly"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cnci6u1bnanaz9vn","fk_workspace_id":"ws5rtbnp","id":"ss0n6uqkmf8lfnv9","order":2,"title":"Annual"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cnci6u1bnanaz9vn","fk_workspace_id":"ws5rtbnp","id":"sec7n14155unsrnb","order":3,"title":"One_Time"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('c05qg32c1ifs2c6x','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','Active','Active','Checkbox','INTEGER',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_columns_v2 VALUES('cvqeqmzx7hwklnxr','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('ch69r5n4dkb8j726','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('ccvgo6hyx6jy469q','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cb6tpxdzkmwbw10y','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cfpxaltxhssahp59','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('c0ga4h5g61ri5bs8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cyrj8icocqtes0ig','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cw99j7ixblzrb6l0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cr9q4l5ih3bhi1fa','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Invoice_Number','Invoice_Number','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cflxcyjhoxvnsbb4','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Issue_Date','Issue_Date','Date','TEXT',0,NULL,0,NULL,0,0,10.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cw9aq439jn2au5ez','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Due_Date','Due_Date','Date','TEXT',0,NULL,0,NULL,0,0,11.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cr2k6cxn5hospxai','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Status','Status','SingleSelect','TEXT',0,NULL,0,NULL,0,0,12.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cr2k6cxn5hospxai","fk_workspace_id":"ws5rtbnp","id":"shjrtyb49q7p8g3b","order":1,"title":"Draft"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cr2k6cxn5hospxai","fk_workspace_id":"ws5rtbnp","id":"slev78v2ixjqi7f4","order":2,"title":"Sent"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cr2k6cxn5hospxai","fk_workspace_id":"ws5rtbnp","id":"s7w3m4kgg7puygef","order":3,"title":"Paid"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"cr2k6cxn5hospxai","fk_workspace_id":"ws5rtbnp","id":"sibx5qpj16fkhiio","order":4,"title":"Overdue"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"cr2k6cxn5hospxai","fk_workspace_id":"ws5rtbnp","id":"sh8tuen9ystea51y","order":5,"title":"Void"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cva51qd46i6v09f9','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Tax_Rate_Pct','Tax_Rate_Pct','Percent','REAL',0,NULL,0,NULL,0,0,13.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cn9xiqkml6x9kmfw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Notes','Notes','LongText','TEXT',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_columns_v2 VALUES('cf4qq7v83celte3r','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('cqkamnz681pjtr59','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('cyb1w483kayju4wc','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('cliy8vlcykgadedi','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('c8mvd3znhvu3cci0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('c4c1asv0xxrui78o','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('cuu3f0qpd3dmlper','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('c2tqpwv59ba3spq5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('cyk9hmce6imy82ix','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','Line_Description','Line_Description','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('c9kphqrrgllnppmr','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','Quantity','Quantity','Number','INTEGER',0,NULL,0,NULL,0,0,10.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('c7og663oh3sby8fq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','Unit_Price','Unit_Price','Currency','REAL',0,NULL,0,NULL,0,0,11.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('c5i2z6mua9qbmips','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','Discount_Pct','Discount_Pct','Percent','REAL',0,NULL,0,NULL,0,0,12.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('chpw9vtng1u02i2n','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','Line_Total','Line_Total','Currency','REAL',0,NULL,0,NULL,0,0,13.0,'{"currency_code":"USD","currency_locale":"en-US"}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_columns_v2 VALUES('c1o3ibj7zvzn5yzq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','id','Id','ID','INTEGER',1,NULL,1,NULL,1,0,1.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('cvib5yhiocde0om0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','created_at','CreatedAt','CreatedTime','TEXT',0,NULL,0,NULL,0,1,2.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('c7c100k9cmor62g8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','updated_at','UpdatedAt','LastModifiedTime','TEXT',0,NULL,0,NULL,0,1,3.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('cnlokquzk5gv55l5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','created_by','nc_created_by','CreatedBy','TEXT',0,NULL,0,NULL,0,1,4.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('cy5qywfccpggym81','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','updated_by','nc_updated_by','LastModifiedBy','TEXT',0,NULL,0,NULL,0,1,5.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('czy26vfuf7lsulop','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','nc_order','nc_order','Order','REAL',0,NULL,0,NULL,0,1,6.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('c34jkusdttant4e3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','__nc_deleted','__nc_deleted','Deleted','INTEGER',0,NULL,0,NULL,0,1,7.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('cw541rlb47y2znkx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','nc_row_meta','nc_row_meta','Meta','TEXT',0,NULL,0,NULL,0,1,8.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('cqns5ujyx0rv64rn','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Ticket_Key','Ticket_Key','SingleLineText','TEXT',0,1,0,NULL,0,0,9.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('c2l606s22u8vxy0s','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Subject','Subject','SingleLineText','TEXT',0,NULL,0,NULL,0,0,10.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('cl3zrhuk5dpzn3x5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Severity','Severity','SingleSelect','TEXT',0,NULL,0,NULL,0,0,11.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"cl3zrhuk5dpzn3x5","fk_workspace_id":"ws5rtbnp","id":"s36qyn4uj2qtt767","order":1,"title":"Sev1_Outage"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"cl3zrhuk5dpzn3x5","fk_workspace_id":"ws5rtbnp","id":"s0y9hkla8a2ctvxk","order":2,"title":"Sev2_Degraded"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"cl3zrhuk5dpzn3x5","fk_workspace_id":"ws5rtbnp","id":"snxl9ajac8uc3j2a","order":3,"title":"Sev3_Normal"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"cl3zrhuk5dpzn3x5","fk_workspace_id":"ws5rtbnp","id":"s9fucv4sq1upal0f","order":4,"title":"Sev4_Question"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('c5qs236b7msqwpn9','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Status','Status','SingleSelect','TEXT',0,NULL,0,NULL,0,0,12.0,'{}','{"options":[{"base_id":"pc05wrgc47mnq2t5","color":"#cfdafe","fk_column_id":"c5qs236b7msqwpn9","fk_workspace_id":"ws5rtbnp","id":"sbbz47yybrtizj17","order":1,"title":"Open"},{"base_id":"pc05wrgc47mnq2t5","color":"#d0f1fd","fk_column_id":"c5qs236b7msqwpn9","fk_workspace_id":"ws5rtbnp","id":"s1dlk4spfh4fh5pn","order":2,"title":"Investigating"},{"base_id":"pc05wrgc47mnq2t5","color":"#c2f5e9","fk_column_id":"c5qs236b7msqwpn9","fk_workspace_id":"ws5rtbnp","id":"smkkpol675j3n3hw","order":3,"title":"Waiting_Customer"},{"base_id":"pc05wrgc47mnq2t5","color":"#d1f7c4","fk_column_id":"c5qs236b7msqwpn9","fk_workspace_id":"ws5rtbnp","id":"stdmmk5cpru43xdj","order":4,"title":"Resolved"},{"base_id":"pc05wrgc47mnq2t5","color":"#ffeab6","fk_column_id":"c5qs236b7msqwpn9","fk_workspace_id":"ws5rtbnp","id":"suo53c7bd7m587no","order":5,"title":"Closed"}]}',0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('cuxwi36wunebr9oa','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Created_At_1','Created_At','DateTime','TEXT',0,NULL,0,NULL,0,0,13.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('co06jtpk8mwj3nga','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','CSAT_Rating','CSAT_Rating','Rating','REAL',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_columns_v2 VALUES('cm9wxwreq4m3aiob','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Employees','Employees','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.696+00:00','2026-12-11 04:34:46.696+00:00');
INSERT INTO nc_columns_v2 VALUES('c18c0ttgljek6eya','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Departments','Department','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,17.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.696+00:00','2026-12-11 04:34:46.701+00:00');
INSERT INTO nc_columns_v2 VALUES('cm6ne90mhclkg8zb','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Projects','Projects','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,16.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.704+00:00','2026-12-11 04:34:46.704+00:00');
INSERT INTO nc_columns_v2 VALUES('cfrb7t41qhaifk3a','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Departments','Department','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,17.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.704+00:00','2026-12-11 04:34:46.707+00:00');
INSERT INTO nc_columns_v2 VALUES('cyth4xtxi6uc9doa','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Owned_Products','Owned_Products','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,17.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.711+00:00','2026-12-11 04:34:46.711+00:00');
INSERT INTO nc_columns_v2 VALUES('c3kkrxxsmbhgi9o3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','Departments','Owner_Department','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.711+00:00','2026-12-11 04:34:46.714+00:00');
INSERT INTO nc_columns_v2 VALUES('chkjon19irmgdir8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Direct_Reports_Related','Manager','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,18.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.718+00:00','2026-12-11 04:34:46.722+00:00');
INSERT INTO nc_columns_v2 VALUES('cfs4d8ye6xzo5rlx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Direct_Reports','Direct_Reports','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,19.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.718+00:00','2026-12-11 04:34:46.718+00:00');
INSERT INTO nc_columns_v2 VALUES('cpzzvfgxs7oaszdp','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Owned_Clients','Owned_Clients','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,20.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.725+00:00','2026-12-11 04:34:46.725+00:00');
INSERT INTO nc_columns_v2 VALUES('c6itfulago2ytjdl','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Employees','Account_Owner','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,18.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.725+00:00','2026-12-11 04:34:46.729+00:00');
INSERT INTO nc_columns_v2 VALUES('c0m274lbexwe74xp','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Signed_Contracts','Signed_Contracts','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,21.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.732+00:00','2026-12-11 04:34:46.732+00:00');
INSERT INTO nc_columns_v2 VALUES('c4v0rpqute5dgbl1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Employees','Signed_By','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,16.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.732+00:00','2026-12-11 04:34:46.736+00:00');
INSERT INTO nc_columns_v2 VALUES('cowj4th4e60v29o1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Led_Projects','Led_Projects','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,22.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.739+00:00','2026-12-11 04:34:46.739+00:00');
INSERT INTO nc_columns_v2 VALUES('cm3omb9lf3fffsut','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Employees','Project_Lead','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,18.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.739+00:00','2026-12-11 04:34:46.743+00:00');
INSERT INTO nc_columns_v2 VALUES('cz16wpr94lu6c64i','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Assigned_Tasks','Assigned_Tasks','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,23.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.746+00:00','2026-12-11 04:34:46.746+00:00');
INSERT INTO nc_columns_v2 VALUES('c625mhub55mic4uf','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Employees','Assignee','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,17.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.746+00:00','2026-12-11 04:34:46.750+00:00');
INSERT INTO nc_columns_v2 VALUES('ccv6yznxivs904kv','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Project_Assignments','Project_Assignments','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,24.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.753+00:00','2026-12-11 04:34:46.753+00:00');
INSERT INTO nc_columns_v2 VALUES('c74qe587p2qg17kl','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','Employees','Employee','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.753+00:00','2026-12-11 04:34:46.757+00:00');
INSERT INTO nc_columns_v2 VALUES('cmmrcsjrcppapkyc','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Assigned_Tickets','Assigned_Tickets','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,25.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.760+00:00','2026-12-11 04:34:46.760+00:00');
INSERT INTO nc_columns_v2 VALUES('clmhhm1by5mmqm2j','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Employees','Assigned_Engineer','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.760+00:00','2026-12-11 04:34:46.764+00:00');
INSERT INTO nc_columns_v2 VALUES('cfwswl8eaowigker','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Contracts','Contracts','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,19.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.767+00:00','2026-12-11 04:34:46.767+00:00');
INSERT INTO nc_columns_v2 VALUES('cvj5o777nniiv73g','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Clients','Client','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,17.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.767+00:00','2026-12-11 04:34:46.771+00:00');
INSERT INTO nc_columns_v2 VALUES('cavbw7sj2f8j579h','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Projects','Projects','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,20.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.774+00:00','2026-12-11 04:34:46.774+00:00');
INSERT INTO nc_columns_v2 VALUES('cycscpoozflcfaax','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Clients','Client','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,19.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.774+00:00','2026-12-11 04:34:46.778+00:00');
INSERT INTO nc_columns_v2 VALUES('cvsuy5y757hqncwv','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Invoices','Invoices','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,21.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.781+00:00','2026-12-11 04:34:46.781+00:00');
INSERT INTO nc_columns_v2 VALUES('c2pklh3wiwkb2010','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Clients','Client','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.781+00:00','2026-12-11 04:34:46.785+00:00');
INSERT INTO nc_columns_v2 VALUES('ctw7joiqm69psjuj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Support_Tickets','Support_Tickets','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,22.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.788+00:00','2026-12-11 04:34:46.788+00:00');
INSERT INTO nc_columns_v2 VALUES('c2z2u3y6zwmnmmu2','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Clients','Client','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,16.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.788+00:00','2026-12-11 04:34:46.791+00:00');
INSERT INTO nc_columns_v2 VALUES('ckrwvbmkii6d5lbt','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Invoices','Invoices','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,18.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.794+00:00','2026-12-11 04:34:46.794+00:00');
INSERT INTO nc_columns_v2 VALUES('cxbo9r207g45p1ng','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Contracts','Contract','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,16.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.794+00:00','2026-12-11 04:34:46.798+00:00');
INSERT INTO nc_columns_v2 VALUES('c3rh2jge4vxs6nxc','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Tasks','Tasks','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,20.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.802+00:00','2026-12-11 04:34:46.802+00:00');
INSERT INTO nc_columns_v2 VALUES('c1kj8cqmlrulpaoq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Projects','Project','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,18.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.802+00:00','2026-12-11 04:34:46.805+00:00');
INSERT INTO nc_columns_v2 VALUES('clhls09p3gqb9pmz','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Assignments','Assignments','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,21.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.808+00:00','2026-12-11 04:34:46.808+00:00');
INSERT INTO nc_columns_v2 VALUES('ccf426v71tytbpbj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','Projects','Project','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.808+00:00','2026-12-11 04:34:46.813+00:00');
INSERT INTO nc_columns_v2 VALUES('ccpouhjiwnqzb1ct','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Support_Tickets','Support_Tickets','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,22.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.815+00:00','2026-12-11 04:34:46.815+00:00');
INSERT INTO nc_columns_v2 VALUES('cpv0sk6b2fy1oihk','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Projects','Related_Project','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,17.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.815+00:00','2026-12-11 04:34:46.820+00:00');
INSERT INTO nc_columns_v2 VALUES('cm8vz45qvs9nf1xx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Blocked_By_Related','Blocks','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,19.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.823+00:00','2026-12-11 04:34:46.827+00:00');
INSERT INTO nc_columns_v2 VALUES('cmtyezrpaqhk4d0u','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Blocked_By','Blocked_By','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,20.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.823+00:00','2026-12-11 04:34:46.823+00:00');
INSERT INTO nc_columns_v2 VALUES('c2v1hx10bybo45bs','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Line_Items','Line_Items','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,17.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.830+00:00','2026-12-11 04:34:46.830+00:00');
INSERT INTO nc_columns_v2 VALUES('cr54s9bltnaayvaf','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','Invoices','Invoice','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,14.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.830+00:00','2026-12-11 04:34:46.834+00:00');
INSERT INTO nc_columns_v2 VALUES('c6r8wvxtpj9omv10','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','Invoice_Lines','Invoice_Lines','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,16.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.837+00:00','2026-12-11 04:34:46.837+00:00');
INSERT INTO nc_columns_v2 VALUES('c4n6q3kof44hd2ar','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','Products','Product','LinkToAnotherRecord','',0,NULL,0,NULL,0,0,15.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.837+00:00','2026-12-11 04:34:46.841+00:00');
INSERT INTO nc_columns_v2 VALUES('c8fnkjcetkdu6ljn','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Headcount','Headcount','Rollup','',0,NULL,0,NULL,0,0,18.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.843+00:00','2026-12-11 04:34:46.843+00:00');
INSERT INTO nc_columns_v2 VALUES('crcipb9v6b10uxst','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Total_Payroll','Total_Payroll','Rollup','',0,NULL,0,NULL,0,0,19.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.845+00:00','2026-12-11 04:34:46.845+00:00');
INSERT INTO nc_columns_v2 VALUES('ckwq1n17wrnnsr6b','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Active_Projects_Budget','Active_Projects_Budget','Rollup','',0,NULL,0,NULL,0,0,20.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.849+00:00','2026-12-11 04:34:46.849+00:00');
INSERT INTO nc_columns_v2 VALUES('ct772qv7t8atnymy','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Department_Name','Department_Name','Lookup','',0,NULL,0,NULL,0,0,26.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.851+00:00','2026-12-11 04:34:46.851+00:00');
INSERT INTO nc_columns_v2 VALUES('crq3sawklzqrn5mp','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Assigned_Task_Count','Assigned_Task_Count','Rollup','',0,NULL,0,NULL,0,0,27.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.854+00:00','2026-12-11 04:34:46.854+00:00');
INSERT INTO nc_columns_v2 VALUES('cmmn3vq5z4ifxb3r','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Total_Allocation_Pct','Total_Allocation_Pct','Rollup','',0,NULL,0,NULL,0,0,28.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.858+00:00','2026-12-11 04:34:46.858+00:00');
INSERT INTO nc_columns_v2 VALUES('csfawii19qg4bzyl','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Total_Contract_Value','Total_Contract_Value','Rollup','',0,NULL,0,NULL,0,0,23.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.861+00:00','2026-12-11 04:34:46.861+00:00');
INSERT INTO nc_columns_v2 VALUES('c9ihi0xu024qobzo','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Project_Count','Project_Count','Rollup','',0,NULL,0,NULL,0,0,24.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.864+00:00','2026-12-11 04:34:46.864+00:00');
INSERT INTO nc_columns_v2 VALUES('czi8t9vekifhx4sj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Ticket_Count','Ticket_Count','Rollup','',0,NULL,0,NULL,0,0,25.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.867+00:00','2026-12-11 04:34:46.867+00:00');
INSERT INTO nc_columns_v2 VALUES('cjv88ay23vsw3p66','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Client_Tier','Client_Tier','Lookup','',0,NULL,0,NULL,0,0,23.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.869+00:00','2026-12-11 04:34:46.869+00:00');
INSERT INTO nc_columns_v2 VALUES('c5xc10xr6cznz6c2','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Total_Story_Points','Total_Story_Points','Rollup','',0,NULL,0,NULL,0,0,24.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.873+00:00','2026-12-11 04:34:46.873+00:00');
INSERT INTO nc_columns_v2 VALUES('c2l6dnc1rmk8bo2x','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Total_Actual_Hours','Total_Actual_Hours','Rollup','',0,NULL,0,NULL,0,0,25.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.876+00:00','2026-12-11 04:34:46.876+00:00');
INSERT INTO nc_columns_v2 VALUES('c5jncjja484agpha','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Team_Members','Team_Members','Rollup','',0,NULL,0,NULL,0,0,26.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.879+00:00','2026-12-11 04:34:46.879+00:00');
INSERT INTO nc_columns_v2 VALUES('cnkxmcl98s8gj5ei','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Client_Name','Client_Name','Lookup','',0,NULL,0,NULL,0,0,18.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.883+00:00','2026-12-11 04:34:46.883+00:00');
INSERT INTO nc_columns_v2 VALUES('cy63cgcoxainef5o','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Subtotal_Amount','Subtotal_Amount','Rollup','',0,NULL,0,NULL,0,0,19.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.885+00:00','2026-12-11 04:34:46.885+00:00');
INSERT INTO nc_columns_v2 VALUES('cttawb08q3epo5mj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Line_Item_Count','Line_Item_Count','Rollup','',0,NULL,0,NULL,0,0,20.0,'{}',NULL,0,'ws5rtbnp','2026-12-11 04:34:46.889+00:00','2026-12-11 04:34:46.889+00:00');
CREATE TABLE nc_views_v2 (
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
INSERT INTO nc_views_v2 VALUES('v8gbzspxygpoqg2y','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mb6bluv9tcevshgm','Departments',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_views_v2 VALUES('vy7tpcmo6788edzd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m5fwnmeiuklyxba2','Employees',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_views_v2 VALUES('v2eacm3yae779fiy','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mso8e8y3yydxc9aj','Clients',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_views_v2 VALUES('v94ll1rj9rig3lby','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mphivvqznk5lnsam','Contracts',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_views_v2 VALUES('vt758pmw52j9mfgm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m93nw1p9555v0y9w','Projects',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_views_v2 VALUES('vlhr1u2z5mpy4ezo','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','me1hq6kozbs9bz2j','Project_Assignments',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_views_v2 VALUES('vbdzlpiysjl6j3zw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mfy076d09iledabx','Tasks',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_views_v2 VALUES('vnujr7dqn6xbgckx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mk1z1m2i9feqf6fw','Products',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_views_v2 VALUES('v1rteai657qthcan','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','ml4fw90skive56gm','Invoices',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_views_v2 VALUES('vt5s3h59gh8jtz4a','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','mic1q35ho6m82bfu','Invoice_Line_Items',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_views_v2 VALUES('v68ns0vi5z8zbzdd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','m1zcu8g2xpv8h6fn','Support_Tickets',NULL,3,'collaborative',NULL,NULL,1.0,'{}','utd8y6cv6wre15pw',NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
CREATE TABLE nc_view_columns_v2 (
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
INSERT INTO nc_view_columns_v2 VALUES('vc2d5411jahhtvr1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cb9j7b3ra3x7e47a',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc5ztyxxdl5pg9qr','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cjciydant891zoqm',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vct3o52xso8mji97','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','comc5t4j4ae5ys3i',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcizdfhfikrt7m7r','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cpwktregqpd4heg8',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc0k7k5uxtey2vh3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','ce6ifhi26t6pvom6',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc3bmqhryl70sm84','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','crcxsjob36z4drtd',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc91a2829rdgty1c','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cgt92khfg1arfc5a',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vclfxbapnhu5xl05','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cnx936kdjmbg3gpw',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcblv15b8cdelayy','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cn6ih4ssvrryt7vm',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcyfl6e4t0ywr71m','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cv847t3zgm9mr3x6',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc30tbnip8kiytob','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cl7ffhx6lps36uas',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcq5g6qyc09ld8cb','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cdesej105xlhnzkw',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcv7gfd2qnc7t4qp','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','ck4al8spxejo044e',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcld6gmze505o9h8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','ca2osx7yvmiji6n6',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.657+00:00','2026-12-11 04:34:46.657+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc87cjxb1di3f80d','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cugd0pz9py5gdf0u',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vczunagls4p9cw9y','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','chicdpnfrflizfnb',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcnvtjvi8u0sm5yh','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c7nz7j16jm1qtae4',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcka9zht72ay2jnj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cbe2ujnwmwvan9v9',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcs5p9iqp6ixv3yj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','ctj6v6desnrpvdyk',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcykhh6ejd2ylm4n','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cv9o9vqaoeoyvxfm',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc4pz0uyst322m8t','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c4f4pfctgte5olzt',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vclb6bpdh1o08z09','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c9oepmr1cd38a11k',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcs309em06nlicd7','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c2s8d6tj8wh9mk1n',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcf42vwufnltfo83','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','crtczk95ayat6mt1',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcnuute1ig7thiln','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c4b6an9ru8j1lpi6',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc3akh7nzc3hximz','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cqoz8w78o15yyxt1',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcprf8lspswl9e9i','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c7s1y9wqk7muqn28',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcs69k6z8y83i8y5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cqde90sli6u9vkez',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc0vq2chhixksshy','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','ce401gzg8di28jwx',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc3sbds1k9vhb4vi','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c673ltbbadn9qcfa',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.660+00:00','2026-12-11 04:34:46.660+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vckrawlvln0ahhie','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','ccf8e7kjuut8zk4e',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcfqyiyqlicwq5fx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c5ignifwv4vj2iu5',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcmhhavyakl4kdiy','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c5wuc7phiispzu3h',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcmwvloftdhbm8dj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cl9x5ixermlpicla',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9pj1trphrbd7aq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cvsxh6sh81257gsl',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcjm1d1gmwwe8z4m','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cvqqe7m2sbrak77b',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vchumwjdyer2qcvx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cadg2ek9wbhjf62n',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc37rhs12mv5m2c6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cv6bhv5es1cg7lrf',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc8g174r5obm5xxg','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c00v8gw1ic52kifx',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcimrgacu6b0wkz9','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c4hnm0krlr48sjz3',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcsyorj756rxgvgk','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cyeckbyu5h7kitsm',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9zlybe8f735evu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c9vk7o89jyjl6j7e',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcf341scqlsdt29z','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c3ffphbpypxwa3v3',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc8xjdpbw62f7bs5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cnn7gap9pfmik3mk',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc7d4agkgnp970ng','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c72txre7k91f1ozj',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc49deegoqm84ft1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c2g2e3m7wqdwlfvd',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcc6gapnvqnxgd7y','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','civ5zp57bnopo7fa',1,17.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.665+00:00','2026-12-11 04:34:46.665+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vczl4gxiz1wcymwu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','c7mgmo1qezfzit4x',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcz4tevo6ey8tgl4','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','c4qykfgwl07r2m8a',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcow3x4hhp0yn146','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','c9ef7tie54941kgu',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc18q38m4zqgmq8l','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','c3iy6n38mbuzehd0',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcucgc01niiolxc3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','ctppjj3643drvx7c',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcrgp3xyckyv6x82','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','ciu7x2of1c5ocw7h',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vce0yy272srfpaj2','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','csghzenhpx193e4w',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcqlxq9h381r92vs','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','cuppo6s6l72ssurc',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcc5l15o4ga7m2an','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','cthvqtma8x5ly6yj',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vckgrmq7wrlpbl25','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','ct62vx113hp5pm07',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9odt7lk5gcd3lh','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','ciljts1ze8oy7l0y',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcnfnk2e9x0ry2p7','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','c8glb6jc5fzbxo41',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vccdgv474qfv9a9u','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','cht5emmo99bqoi69',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vctllctpo7vw67lp','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','c2o6ueargpbb1804',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcr67idsmnbv0baa','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','cqljtp17cswem0lm',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.669+00:00','2026-12-11 04:34:46.669+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcy5b8xq6rbe6yo5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cj6h3tadktln7p2o',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcd3kgvkvlaydyk5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cabw4y2nd5oid8xx',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc1jyg6kn9c509p9','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cdjuubh4yy8gjiwe',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcc33vc3ahvbdvnj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','c5q8fc6gru4sgr04',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vclink46wv0ex71y','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','ck8cxjadk7qfsocv',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcgizw7xzodl694b','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cb1zk042h434gijd',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcxiegvrgrxt752m','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','c5k98u0k4sg0nihw',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcd6oblli26z0bi8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cx5b3174burp9ark',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcawkgcoa9p5vd2e','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','crcb5ians2nvj794',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vculacidk8qqbj4l','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cy1ks1jq7yiqa0tt',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc0nfdeoveoctnaf','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','ccxffcxh36w1mrmj',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcafpvg5cw5lo7t8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cm8bgfm8anu7ih86',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcx53ir6714itxoo','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','c0m0nttt6ou9d0jq',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcapz0ia6ab8lt79','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cpf9omokf7crj8xw',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcdwuix5u8jzvnmu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','ch010zbs563ryy6s',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcykwcna2xu8yvg0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','chfm1gackhcywqeo',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.672+00:00','2026-12-11 04:34:46.672+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcd6zem2cpcvmn6n','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','ctqpx90xkbg8ij1o',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc0um9lavstwl3a0','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','c1bapyrl3y5028s0',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcat97eic1zj33v6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','crcftfjygqotkqro',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vch1s6o8xouwo43v','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','ckyizgjz9f1jtaad',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcuzkyibln0o5a7q','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','caakipq3be9ys3ft',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vczbo7x1whe27h7p','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','cfe7f2vognxfg521',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc5wpsz442907mn5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','cl6syxg64x7hp51f',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc1z48ferxmw2htg','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','ccodczd82mmkf247',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc0zdjxict0p3n2o','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','cj4mczftcxlidkv0',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcht5vopt1ns3jh6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','cytbnzsqn2918htg',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcungevderyha1em','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','ci3uiof6mwmyrdmc',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vci8ndkyl300n1z8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','cgg104qad8yc059t',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc88cm3s8gq5juu8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','c6yhb2jnshcymtc0',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.676+00:00','2026-12-11 04:34:46.676+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc4m5fazcnwcet96','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cvhgzj9ffeoddnfk',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcqxvt48iiifeucd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cf75godaabyyfz7v',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc5joyzbolkovaot','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cm2g4rjkcla2dc7i',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc572izsni5rz1cu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','chs5rvu2v1zwm93w',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc5yuqnabikjfzn8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cllvtxgl5lk1g9v0',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcaqwnu585yn6qio','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cngflh9s74dyx8b4',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcit2aku16m7vh1o','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','c75000v1rlxjtv0s',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcsceccgalduluei','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','c3n8gwl4727dlwwm',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcugqo7zfrvi2azx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','c3yfyfi5zburo3i3',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcmyypk81h0lvv7l','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','caehkp4oy1o5bmhh',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc84tsyt3uwxsc97','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cnedzo5cdr26iyf6',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcu5pav71ilacpvw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','civ8f59btzqaqey6',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcf1jd0w4pu6iuex','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cvpdi9msc7xn826k',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcw5p708p945o3m2','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cjyl0ml12f62ixfe',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vchg361r4anb00rh','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cjmhnw517z1bkyne',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcjdoyi8515uphwa','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cxr01egcgxs4xa5p',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.678+00:00','2026-12-11 04:34:46.678+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcfbm241k3gsan5c','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','ch4uohu8hhmmymgz',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcd0xmamwmibyc9p','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cyhdb3ja1m237c7w',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcgpppalzyp28fnx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cr23mycj4b6e3rjm',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc04f8bmox59nubd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cnyrebcwvepdoffi',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vchwgrivt62554u5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cvgog6fb23qd0ytv',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc8d1ibyi2z2pa9b','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','c2z6gz5wgk8dxt37',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcazxsz3avfkra8y','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cpr1xsytfvoqv9e5',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcjpu505jjzme89w','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cwa0ilej9m6wiznq',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vckxx3354z1nzclk','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','chsp07ge94302vyr',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcoin78rfu5bnl53','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','c2udc3b7301ty322',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcfyf8mxfr4smb7z','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cn5a12ancsqkh0ii',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vceax83n1ajuuaah','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cf8ofb0s692mb00w',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vclw6f1tzxpryby5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','cnci6u1bnanaz9vn',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcraq8o96csavvhq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','c05qg32c1ifs2c6x',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.682+00:00','2026-12-11 04:34:46.682+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcmp0c4sk3u6a1xy','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cvqeqmzx7hwklnxr',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcgd81jhlmcifpde','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','ch69r5n4dkb8j726',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcq8f6657015rsoy','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','ccvgo6hyx6jy469q',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vctxh0yht3p7kdju','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cb6tpxdzkmwbw10y',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcrvkcl9luhasuiw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cfpxaltxhssahp59',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vczqm1sh4bd4grtl','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','c0ga4h5g61ri5bs8',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcehx3qed7swqlmx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cyrj8icocqtes0ig',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcz3kvsl2zlm0fh6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cw99j7ixblzrb6l0',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9sx26a16nstqjm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cr9q4l5ih3bhi1fa',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc8fu56grlfzzn3x','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cflxcyjhoxvnsbb4',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcnlidnw5zcuak77','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cw9aq439jn2au5ez',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcg3ykyruxjhyci4','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cr2k6cxn5hospxai',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcdqmavcrnxvmpn1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cva51qd46i6v09f9',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vczetvdl3i3t6jnb','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cn9xiqkml6x9kmfw',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.685+00:00','2026-12-11 04:34:46.685+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc3ze0bh8ss12sxi','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','cf4qq7v83celte3r',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc948agokzzmhdcw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','cqkamnz681pjtr59',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcgm6ngb325l7c6z','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','cyb1w483kayju4wc',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcno5af6hx0c5i3p','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','cliy8vlcykgadedi',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcn2svfvcjeb0r9x','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','c8mvd3znhvu3cci0',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9v2jthpg1ukdwd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','c4c1asv0xxrui78o',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcco7n88gu79hp0w','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','cuu3f0qpd3dmlper',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc39tvtx2xlim1ll','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','c2tqpwv59ba3spq5',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vckjpj855pwtdvb5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','cyk9hmce6imy82ix',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc0mdj0fqsw2z8de','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','c9kphqrrgllnppmr',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcj3sv39xq4ielxq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','c7og663oh3sby8fq',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc3s8hyc4hgwaehq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','c5i2z6mua9qbmips',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vclpx9m3nsl8ccbc','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','chpw9vtng1u02i2n',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.689+00:00','2026-12-11 04:34:46.689+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc1l6wzg181592i4','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','c1o3ibj7zvzn5yzq',1,1.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc1ngdgu4dqarp3w','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','cvib5yhiocde0om0',1,2.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcpdg4si80hmgjis','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','c7c100k9cmor62g8',1,3.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vccsoxcufmo8wac3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','cnlokquzk5gv55l5',1,4.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcj0qul3rd4in6yd','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','cy5qywfccpggym81',1,5.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcqr7868cupd0i8s','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','czy26vfuf7lsulop',1,6.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcpctjj55dfssvjb','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','c34jkusdttant4e3',1,7.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9mv468kt0qp8ne','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','cw541rlb47y2znkx',1,8.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9sywcmgfbu86o9','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','cqns5ujyx0rv64rn',1,9.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9zrzo1csmwtcrs','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','c2l606s22u8vxy0s',1,10.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcrmz5ccc9sbcen7','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','cl3zrhuk5dpzn3x5',1,11.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc1oeayzkymdokb8','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','c5qs236b7msqwpn9',1,12.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc1d1vsucyzuo5hm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','cuxwi36wunebr9oa',1,13.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcj4b2jp0u523iqn','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','co06jtpk8mwj3nga',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.692+00:00','2026-12-11 04:34:46.692+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcpyi0hl5n8bqlvj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cm9wxwreq4m3aiob',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.696+00:00','2026-12-11 04:34:46.696+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcnw8xkza1pu3pq5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c18c0ttgljek6eya',1,17.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.696+00:00','2026-12-11 04:34:46.696+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vco7443y60n7fzof','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cm6ne90mhclkg8zb',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.704+00:00','2026-12-11 04:34:46.704+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vchx5utzzqvs9svw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cfrb7t41qhaifk3a',1,17.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.704+00:00','2026-12-11 04:34:46.704+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcqesufkukp3vyiu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','cyth4xtxi6uc9doa',1,17.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.711+00:00','2026-12-11 04:34:46.711+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcv7497bjq8o6x7q','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','c3kkrxxsmbhgi9o3',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.711+00:00','2026-12-11 04:34:46.711+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcl0j24wnsksa3vu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','chkjon19irmgdir8',1,18.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.718+00:00','2026-12-11 04:34:46.718+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcgqxj3z4yj76yrl','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cfs4d8ye6xzo5rlx',1,19.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.718+00:00','2026-12-11 04:34:46.718+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcrq5wz5vu1tsill','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cpzzvfgxs7oaszdp',1,20.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.725+00:00','2026-12-11 04:34:46.725+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vct3kovb3reyxv36','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c6itfulago2ytjdl',1,18.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.725+00:00','2026-12-11 04:34:46.725+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vclta8gb94yiwcib','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','c0m274lbexwe74xp',1,21.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.732+00:00','2026-12-11 04:34:46.732+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcd0hbo500c7ccct','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','c4v0rpqute5dgbl1',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.732+00:00','2026-12-11 04:34:46.732+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc1jyc316p8b5suz','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cowj4th4e60v29o1',1,22.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.739+00:00','2026-12-11 04:34:46.739+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcofubh8755zpwus','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cm3omb9lf3fffsut',1,18.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.739+00:00','2026-12-11 04:34:46.739+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vccdmf7hehevdghr','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cz16wpr94lu6c64i',1,23.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.746+00:00','2026-12-11 04:34:46.746+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcq5vbcg3ra1o08u','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','c625mhub55mic4uf',1,17.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.746+00:00','2026-12-11 04:34:46.746+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc37ttl6r6lnz6f1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','ccv6yznxivs904kv',1,24.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.753+00:00','2026-12-11 04:34:46.753+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vch3riv5oyx9yw4e','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','c74qe587p2qg17kl',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.753+00:00','2026-12-11 04:34:46.753+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcge4t8lx75jhlw1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cmmrcsjrcppapkyc',1,25.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.760+00:00','2026-12-11 04:34:46.760+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcs9fg9kf7xqh33c','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','clmhhm1by5mmqm2j',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.760+00:00','2026-12-11 04:34:46.760+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vczqqt0x15kmoez3','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cfwswl8eaowigker',1,19.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.767+00:00','2026-12-11 04:34:46.767+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcso1szladnryp87','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','cvj5o777nniiv73g',1,17.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.767+00:00','2026-12-11 04:34:46.767+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vchp00mh8gdag775','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cavbw7sj2f8j579h',1,20.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.774+00:00','2026-12-11 04:34:46.774+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcpwsjlufn9nrh00','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cycscpoozflcfaax',1,19.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.774+00:00','2026-12-11 04:34:46.774+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc2wbdpfw8bfrtgv','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','cvsuy5y757hqncwv',1,21.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.781+00:00','2026-12-11 04:34:46.781+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc51ryywgumh9ovi','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','c2pklh3wiwkb2010',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.781+00:00','2026-12-11 04:34:46.781+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc46iqhjktgg7rwa','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','ctw7joiqm69psjuj',1,22.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.788+00:00','2026-12-11 04:34:46.788+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcfjizfeaiotoqmp','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','c2z2u3y6zwmnmmu2',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.788+00:00','2026-12-11 04:34:46.788+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcpa8q8g7cnamywb','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v94ll1rj9rig3lby','ckrwvbmkii6d5lbt',1,18.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.794+00:00','2026-12-11 04:34:46.794+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcq6lpx6espaoghu','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cxbo9r207g45p1ng',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.794+00:00','2026-12-11 04:34:46.794+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcld632ou1ro6val','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','c3rh2jge4vxs6nxc',1,20.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.802+00:00','2026-12-11 04:34:46.802+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc833ncmt0pvv95a','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','c1kj8cqmlrulpaoq',1,18.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.802+00:00','2026-12-11 04:34:46.802+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcix32dw4xtn9xev','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','clhls09p3gqb9pmz',1,21.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.808+00:00','2026-12-11 04:34:46.808+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcy3lvszosb737q1','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vlhr1u2z5mpy4ezo','ccf426v71tytbpbj',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.808+00:00','2026-12-11 04:34:46.808+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcqazeprlsn5l3ht','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','ccpouhjiwnqzb1ct',1,22.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.815+00:00','2026-12-11 04:34:46.815+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcdqch4lmh0zhbiq','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v68ns0vi5z8zbzdd','cpv0sk6b2fy1oihk',1,17.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.815+00:00','2026-12-11 04:34:46.815+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcmfda0wh9dp0rsp','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cm8vz45qvs9nf1xx',1,19.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.823+00:00','2026-12-11 04:34:46.823+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vctidtj0scny81q2','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vbdzlpiysjl6j3zw','cmtyezrpaqhk4d0u',1,20.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.823+00:00','2026-12-11 04:34:46.823+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vczxn55x434fcetw','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','c2v1hx10bybo45bs',1,17.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.830+00:00','2026-12-11 04:34:46.830+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc9px5h5e2d1i1k6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','cr54s9bltnaayvaf',1,14.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.830+00:00','2026-12-11 04:34:46.830+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc29wtqcn7beuu24','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vnujr7dqn6xbgckx','c6r8wvxtpj9omv10',1,16.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.837+00:00','2026-12-11 04:34:46.837+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcrvpd8a5jmlccmr','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt5s3h59gh8jtz4a','c4n6q3kof44hd2ar',1,15.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.837+00:00','2026-12-11 04:34:46.837+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcmomjmuydt1h0pj','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','c8fnkjcetkdu6ljn',1,18.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.843+00:00','2026-12-11 04:34:46.843+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc8hcluf4z5w4avx','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','crcipb9v6b10uxst',1,19.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.845+00:00','2026-12-11 04:34:46.845+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcy2b61aik8a4b2v','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v8gbzspxygpoqg2y','ckwq1n17wrnnsr6b',1,20.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.849+00:00','2026-12-11 04:34:46.849+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc6cvf15rzbi0ijt','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','ct772qv7t8atnymy',1,26.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.851+00:00','2026-12-11 04:34:46.851+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcfumvylgrb0mao5','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','crq3sawklzqrn5mp',1,27.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.854+00:00','2026-12-11 04:34:46.854+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc8ba5hakt0wb4dm','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vy7tpcmo6788edzd','cmmn3vq5z4ifxb3r',1,28.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.858+00:00','2026-12-11 04:34:46.858+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc0szuznw4qasey6','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','csfawii19qg4bzyl',1,23.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.861+00:00','2026-12-11 04:34:46.861+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcd6qysdcxts8fge','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','c9ihi0xu024qobzo',1,24.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.864+00:00','2026-12-11 04:34:46.864+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcs9v2f19a2n4mlb','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v2eacm3yae779fiy','czi8t9vekifhx4sj',1,25.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.867+00:00','2026-12-11 04:34:46.867+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vciigu65md8xpgnk','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','cjv88ay23vsw3p66',1,23.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.869+00:00','2026-12-11 04:34:46.869+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcj465gzeb4o662r','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','c5xc10xr6cznz6c2',1,24.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.873+00:00','2026-12-11 04:34:46.873+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vc8k3q8kp3qatvfi','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','c2l6dnc1rmk8bo2x',1,25.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.876+00:00','2026-12-11 04:34:46.876+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcdzbprnyuze3ifc','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','vt758pmw52j9mfgm','c5jncjja484agpha',1,26.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.879+00:00','2026-12-11 04:34:46.879+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vch82cwi7tppgk3l','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cnkxmcl98s8gj5ei',1,18.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.883+00:00','2026-12-11 04:34:46.883+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcusmekn4qi9gcml','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cy63cgcoxainef5o',1,19.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.885+00:00','2026-12-11 04:34:46.885+00:00');
INSERT INTO nc_view_columns_v2 VALUES('vcuc7xlyjty5med2','pc05wrgc47mnq2t5','bi5gi6c7a5cgb983','v1rteai657qthcan','cttawb08q3epo5mj',1,20.0,NULL,'ws5rtbnp','2026-12-11 04:34:46.889+00:00','2026-12-11 04:34:46.889+00:00');
CREATE TABLE nc_filter_exp_v2 (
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
CREATE TABLE nc_sort_v2 (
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
CREATE TABLE nc_col_relations_v2 (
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
INSERT INTO nc_col_relations_v2 VALUES('lw6lsu4ueaz4lnop','cm9wxwreq4m3aiob','m5fwnmeiuklyxba2','hm','parent','c18c0ttgljek6eya','mb6bluv9tcevshgm','m5fwnmeiuklyxba2','nc_rel_rs6vt4rx63s2p','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.696+00:00','2026-12-11 04:34:46.696+00:00');
INSERT INTO nc_col_relations_v2 VALUES('llj6moyi12sfzvly','c18c0ttgljek6eya','mb6bluv9tcevshgm','bt','child','cm9wxwreq4m3aiob','mb6bluv9tcevshgm','m5fwnmeiuklyxba2','nc_rel_rs6vt4rx63s2p','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.696+00:00','2026-12-11 04:34:46.696+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lh63kt2uo5qeujis','cm6ne90mhclkg8zb','m93nw1p9555v0y9w','hm','parent','cfrb7t41qhaifk3a','mb6bluv9tcevshgm','m93nw1p9555v0y9w','nc_rel_rd4b8vslt087a','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.704+00:00','2026-12-11 04:34:46.704+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lsaysllu80ukrk14','cfrb7t41qhaifk3a','mb6bluv9tcevshgm','bt','child','cm6ne90mhclkg8zb','mb6bluv9tcevshgm','m93nw1p9555v0y9w','nc_rel_rd4b8vslt087a','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.704+00:00','2026-12-11 04:34:46.704+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lwwby4x7n82k5w7o','cyth4xtxi6uc9doa','mk1z1m2i9feqf6fw','hm','parent','c3kkrxxsmbhgi9o3','mb6bluv9tcevshgm','mk1z1m2i9feqf6fw','nc_rel_rcuz5j4knw69j','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.711+00:00','2026-12-11 04:34:46.711+00:00');
INSERT INTO nc_col_relations_v2 VALUES('ltnajlkzrgx9jr24','c3kkrxxsmbhgi9o3','mb6bluv9tcevshgm','bt','child','cyth4xtxi6uc9doa','mb6bluv9tcevshgm','mk1z1m2i9feqf6fw','nc_rel_rcuz5j4knw69j','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.711+00:00','2026-12-11 04:34:46.711+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lht0deg9ehm84zck','cfs4d8ye6xzo5rlx','m5fwnmeiuklyxba2','hm','parent','chkjon19irmgdir8','m5fwnmeiuklyxba2','m5fwnmeiuklyxba2','nc_rel_r6d94xlg4cqa8','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.718+00:00','2026-12-11 04:34:46.718+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l7p2w5xhez2elygh','chkjon19irmgdir8','m5fwnmeiuklyxba2','bt','child','cfs4d8ye6xzo5rlx','m5fwnmeiuklyxba2','m5fwnmeiuklyxba2','nc_rel_r6d94xlg4cqa8','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.718+00:00','2026-12-11 04:34:46.718+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l4f8wkfs8egvy26o','cpzzvfgxs7oaszdp','mso8e8y3yydxc9aj','hm','parent','c6itfulago2ytjdl','m5fwnmeiuklyxba2','mso8e8y3yydxc9aj','nc_rel_r0wp9nrl4cimv','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.725+00:00','2026-12-11 04:34:46.725+00:00');
INSERT INTO nc_col_relations_v2 VALUES('ld5gdqvrsqh76py7','c6itfulago2ytjdl','m5fwnmeiuklyxba2','bt','child','cpzzvfgxs7oaszdp','m5fwnmeiuklyxba2','mso8e8y3yydxc9aj','nc_rel_r0wp9nrl4cimv','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.725+00:00','2026-12-11 04:34:46.725+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lc1amz8iwep3dxrx','c0m274lbexwe74xp','mphivvqznk5lnsam','hm','parent','c4v0rpqute5dgbl1','m5fwnmeiuklyxba2','mphivvqznk5lnsam','nc_rel_ryo8xiyym7x8v','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.732+00:00','2026-12-11 04:34:46.732+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lztzxlf9phl1gqau','c4v0rpqute5dgbl1','m5fwnmeiuklyxba2','bt','child','c0m274lbexwe74xp','m5fwnmeiuklyxba2','mphivvqznk5lnsam','nc_rel_ryo8xiyym7x8v','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.732+00:00','2026-12-11 04:34:46.732+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lna8nut5ophqoz0v','cowj4th4e60v29o1','m93nw1p9555v0y9w','hm','parent','cm3omb9lf3fffsut','m5fwnmeiuklyxba2','m93nw1p9555v0y9w','nc_rel_rxg0a5y5uf36o','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.739+00:00','2026-12-11 04:34:46.739+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l53jq1llhqtg4h1e','cm3omb9lf3fffsut','m5fwnmeiuklyxba2','bt','child','cowj4th4e60v29o1','m5fwnmeiuklyxba2','m93nw1p9555v0y9w','nc_rel_rxg0a5y5uf36o','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.739+00:00','2026-12-11 04:34:46.739+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l576f294onl7ese3','cz16wpr94lu6c64i','mfy076d09iledabx','hm','parent','c625mhub55mic4uf','m5fwnmeiuklyxba2','mfy076d09iledabx','nc_rel_r8ttcshg6astv','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.746+00:00','2026-12-11 04:34:46.746+00:00');
INSERT INTO nc_col_relations_v2 VALUES('ltssxhqvp3e5u2hk','c625mhub55mic4uf','m5fwnmeiuklyxba2','bt','child','cz16wpr94lu6c64i','m5fwnmeiuklyxba2','mfy076d09iledabx','nc_rel_r8ttcshg6astv','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.746+00:00','2026-12-11 04:34:46.746+00:00');
INSERT INTO nc_col_relations_v2 VALUES('limpr1kapgcs6ccq','ccv6yznxivs904kv','me1hq6kozbs9bz2j','hm','parent','c74qe587p2qg17kl','m5fwnmeiuklyxba2','me1hq6kozbs9bz2j','nc_rel_rq6cx1dm5shkf','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.753+00:00','2026-12-11 04:34:46.753+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l6zorrslgg3sbls6','c74qe587p2qg17kl','m5fwnmeiuklyxba2','bt','child','ccv6yznxivs904kv','m5fwnmeiuklyxba2','me1hq6kozbs9bz2j','nc_rel_rq6cx1dm5shkf','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.753+00:00','2026-12-11 04:34:46.753+00:00');
INSERT INTO nc_col_relations_v2 VALUES('ljv0o2r5iivce3yc','cmmrcsjrcppapkyc','m1zcu8g2xpv8h6fn','hm','parent','clmhhm1by5mmqm2j','m5fwnmeiuklyxba2','m1zcu8g2xpv8h6fn','nc_rel_rz0mocdyg7qt9','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.760+00:00','2026-12-11 04:34:46.760+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lxfy3sqxhgwo7jex','clmhhm1by5mmqm2j','m5fwnmeiuklyxba2','bt','child','cmmrcsjrcppapkyc','m5fwnmeiuklyxba2','m1zcu8g2xpv8h6fn','nc_rel_rz0mocdyg7qt9','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.760+00:00','2026-12-11 04:34:46.760+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lvdnlxcryeow8uj1','cfwswl8eaowigker','mphivvqznk5lnsam','hm','parent','cvj5o777nniiv73g','mso8e8y3yydxc9aj','mphivvqznk5lnsam','nc_rel_riqksj5q5zh6j','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.767+00:00','2026-12-11 04:34:46.767+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l2cjyq6zy2jpof41','cvj5o777nniiv73g','mso8e8y3yydxc9aj','bt','child','cfwswl8eaowigker','mso8e8y3yydxc9aj','mphivvqznk5lnsam','nc_rel_riqksj5q5zh6j','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.767+00:00','2026-12-11 04:34:46.767+00:00');
INSERT INTO nc_col_relations_v2 VALUES('laq49ool1z1q435w','cavbw7sj2f8j579h','m93nw1p9555v0y9w','hm','parent','cycscpoozflcfaax','mso8e8y3yydxc9aj','m93nw1p9555v0y9w','nc_rel_rztm6yrphcjhj','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.774+00:00','2026-12-11 04:34:46.774+00:00');
INSERT INTO nc_col_relations_v2 VALUES('llpqewvebnxiqij5','cycscpoozflcfaax','mso8e8y3yydxc9aj','bt','child','cavbw7sj2f8j579h','mso8e8y3yydxc9aj','m93nw1p9555v0y9w','nc_rel_rztm6yrphcjhj','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.774+00:00','2026-12-11 04:34:46.774+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lfjhyyo4t14rkrn0','cvsuy5y757hqncwv','ml4fw90skive56gm','hm','parent','c2pklh3wiwkb2010','mso8e8y3yydxc9aj','ml4fw90skive56gm','nc_rel_rjolulkbsz57q','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.781+00:00','2026-12-11 04:34:46.781+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lt5eqro37nw3e09r','c2pklh3wiwkb2010','mso8e8y3yydxc9aj','bt','child','cvsuy5y757hqncwv','mso8e8y3yydxc9aj','ml4fw90skive56gm','nc_rel_rjolulkbsz57q','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.781+00:00','2026-12-11 04:34:46.781+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lrvu2x9r52v23fdy','ctw7joiqm69psjuj','m1zcu8g2xpv8h6fn','hm','parent','c2z2u3y6zwmnmmu2','mso8e8y3yydxc9aj','m1zcu8g2xpv8h6fn','nc_rel_rnw3mgox7of6u','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.788+00:00','2026-12-11 04:34:46.788+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lm3bwq0fa6im8zyi','c2z2u3y6zwmnmmu2','mso8e8y3yydxc9aj','bt','child','ctw7joiqm69psjuj','mso8e8y3yydxc9aj','m1zcu8g2xpv8h6fn','nc_rel_rnw3mgox7of6u','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.788+00:00','2026-12-11 04:34:46.788+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lfge4a7ddc2r3uf2','ckrwvbmkii6d5lbt','ml4fw90skive56gm','hm','parent','cxbo9r207g45p1ng','mphivvqznk5lnsam','ml4fw90skive56gm','nc_rel_rt68jt98wrc4h','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.794+00:00','2026-12-11 04:34:46.794+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lk3tbg0cjiewj7nn','cxbo9r207g45p1ng','mphivvqznk5lnsam','bt','child','ckrwvbmkii6d5lbt','mphivvqznk5lnsam','ml4fw90skive56gm','nc_rel_rt68jt98wrc4h','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.794+00:00','2026-12-11 04:34:46.794+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l8zrdu22aoqi0ay8','c3rh2jge4vxs6nxc','mfy076d09iledabx','hm','parent','c1kj8cqmlrulpaoq','m93nw1p9555v0y9w','mfy076d09iledabx','nc_rel_rhft0mavekj6v','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.802+00:00','2026-12-11 04:34:46.802+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l0xm4wks8adu48hj','c1kj8cqmlrulpaoq','m93nw1p9555v0y9w','bt','child','c3rh2jge4vxs6nxc','m93nw1p9555v0y9w','mfy076d09iledabx','nc_rel_rhft0mavekj6v','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.802+00:00','2026-12-11 04:34:46.802+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lpnqhruib326r8os','clhls09p3gqb9pmz','me1hq6kozbs9bz2j','hm','parent','ccf426v71tytbpbj','m93nw1p9555v0y9w','me1hq6kozbs9bz2j','nc_rel_rhdd8rbq2q8sd','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.808+00:00','2026-12-11 04:34:46.808+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lnef880omr2p2cz6','ccf426v71tytbpbj','m93nw1p9555v0y9w','bt','child','clhls09p3gqb9pmz','m93nw1p9555v0y9w','me1hq6kozbs9bz2j','nc_rel_rhdd8rbq2q8sd','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.808+00:00','2026-12-11 04:34:46.808+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lj5av9h8r8m7ff71','ccpouhjiwnqzb1ct','m1zcu8g2xpv8h6fn','hm','parent','cpv0sk6b2fy1oihk','m93nw1p9555v0y9w','m1zcu8g2xpv8h6fn','nc_rel_rz5ov43x5w9ev','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.815+00:00','2026-12-11 04:34:46.815+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lpj9ddo0tmif4kle','cpv0sk6b2fy1oihk','m93nw1p9555v0y9w','bt','child','ccpouhjiwnqzb1ct','m93nw1p9555v0y9w','m1zcu8g2xpv8h6fn','nc_rel_rz5ov43x5w9ev','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.815+00:00','2026-12-11 04:34:46.815+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lb17jlos75zfqe6q','cmtyezrpaqhk4d0u','mfy076d09iledabx','mm','parent','cm8vz45qvs9nf1xx','mfy076d09iledabx','mfy076d09iledabx','nc_rel_r1vsq3l30xc5r','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.823+00:00','2026-12-11 04:34:46.823+00:00');
INSERT INTO nc_col_relations_v2 VALUES('ll4yoah32mij5p1p','cm8vz45qvs9nf1xx','mfy076d09iledabx','mm','child','cmtyezrpaqhk4d0u','mfy076d09iledabx','mfy076d09iledabx','nc_rel_r1vsq3l30xc5r','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.823+00:00','2026-12-11 04:34:46.823+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lairen0ck0e35u77','c2v1hx10bybo45bs','mic1q35ho6m82bfu','hm','parent','cr54s9bltnaayvaf','ml4fw90skive56gm','mic1q35ho6m82bfu','nc_rel_rd8b7p24tq7b0','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.830+00:00','2026-12-11 04:34:46.830+00:00');
INSERT INTO nc_col_relations_v2 VALUES('l6z1w2fv6pzfdsfe','cr54s9bltnaayvaf','ml4fw90skive56gm','bt','child','c2v1hx10bybo45bs','ml4fw90skive56gm','mic1q35ho6m82bfu','nc_rel_rd8b7p24tq7b0','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.830+00:00','2026-12-11 04:34:46.830+00:00');
INSERT INTO nc_col_relations_v2 VALUES('la0jp8d7whxuii0l','c6r8wvxtpj9omv10','mic1q35ho6m82bfu','hm','parent','c4n6q3kof44hd2ar','mk1z1m2i9feqf6fw','mic1q35ho6m82bfu','nc_rel_rflj3didtfjry','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.837+00:00','2026-12-11 04:34:46.837+00:00');
INSERT INTO nc_col_relations_v2 VALUES('lgch1ou0nqltd7nl','c4n6q3kof44hd2ar','mk1z1m2i9feqf6fw','bt','child','c6r8wvxtpj9omv10','mk1z1m2i9feqf6fw','mic1q35ho6m82bfu','nc_rel_rflj3didtfjry','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.837+00:00','2026-12-11 04:34:46.837+00:00');
CREATE TABLE nc_col_lookup_v2 (
  id TEXT PRIMARY KEY,
  fk_column_id TEXT NOT NULL UNIQUE,
  fk_relation_column_id TEXT NOT NULL,
  fk_lookup_column_id TEXT NOT NULL,
  base_id TEXT NOT NULL,
  fk_workspace_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
INSERT INTO nc_col_lookup_v2 VALUES('lkmkzugkob41670u','ct772qv7t8atnymy','c18c0ttgljek6eya','cn6ih4ssvrryt7vm','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.851+00:00','2026-12-11 04:34:46.851+00:00');
INSERT INTO nc_col_lookup_v2 VALUES('lk5kwar8fdp9hhrm','cjv88ay23vsw3p66','cycscpoozflcfaax','cyeckbyu5h7kitsm','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.869+00:00','2026-12-11 04:34:46.869+00:00');
INSERT INTO nc_col_lookup_v2 VALUES('lkp43yc4bpbbowyb','cnkxmcl98s8gj5ei','c2pklh3wiwkb2010','c00v8gw1ic52kifx','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.883+00:00','2026-12-11 04:34:46.883+00:00');
CREATE TABLE nc_col_rollup_v2 (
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
INSERT INTO nc_col_rollup_v2 VALUES('rlwctwzk6ruhgfzl','c8fnkjcetkdu6ljn','cm9wxwreq4m3aiob','c2s8d6tj8wh9mk1n','count','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.843+00:00','2026-12-11 04:34:46.843+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rlj82hrfau1ipd8l','crcipb9v6b10uxst','cm9wxwreq4m3aiob','c7s1y9wqk7muqn28','sum','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.845+00:00','2026-12-11 04:34:46.845+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rluk4q0uh0486amn','ckwq1n17wrnnsr6b','cm6ne90mhclkg8zb','ch010zbs563ryy6s','sum','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.849+00:00','2026-12-11 04:34:46.849+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rl1vlksmwnklrkuw','crq3sawklzqrn5mp','cz16wpr94lu6c64i','c3yfyfi5zburo3i3','count','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.854+00:00','2026-12-11 04:34:46.854+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rlih3sn9khb4vv7n','cmmn3vq5z4ifxb3r','ccv6yznxivs904kv','ci3uiof6mwmyrdmc','sum','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.858+00:00','2026-12-11 04:34:46.858+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rlqimap1o577x6or','csfawii19qg4bzyl','cfwswl8eaowigker','c2o6ueargpbb1804','sum','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.861+00:00','2026-12-11 04:34:46.861+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rldgrn2cvm6htwns','c9ihi0xu024qobzo','cavbw7sj2f8j579h','crcb5ians2nvj794','count','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.864+00:00','2026-12-11 04:34:46.864+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rln1zj6yu19ayvif','czi8t9vekifhx4sj','ctw7joiqm69psjuj','cqns5ujyx0rv64rn','count','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.867+00:00','2026-12-11 04:34:46.867+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rl1s29v3k4qv4oxp','c5xc10xr6cznz6c2','c3rh2jge4vxs6nxc','civ8f59btzqaqey6','sum','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.873+00:00','2026-12-11 04:34:46.873+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rlwtq5yrxjs1cg5a','c2l6dnc1rmk8bo2x','c3rh2jge4vxs6nxc','cjyl0ml12f62ixfe','sum','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.876+00:00','2026-12-11 04:34:46.876+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rl29gmd76i5omth4','c5jncjja484agpha','clhls09p3gqb9pmz','cj4mczftcxlidkv0','count','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.879+00:00','2026-12-11 04:34:46.879+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rljqy9axtcfkkxlv','cy63cgcoxainef5o','c2v1hx10bybo45bs','chpw9vtng1u02i2n','sum','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.885+00:00','2026-12-11 04:34:46.885+00:00');
INSERT INTO nc_col_rollup_v2 VALUES('rleq3vfqqgcsnikp','cttawb08q3epo5mj','c2v1hx10bybo45bs','cyk9hmce6imy82ix','count','pc05wrgc47mnq2t5','ws5rtbnp','2026-12-11 04:34:46.889+00:00','2026-12-11 04:34:46.889+00:00');
CREATE TABLE IF NOT EXISTS "nc_mb6bluv9tcevshgm" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Name" TEXT, "Code" TEXT, "Cost_Center" TEXT, "Annual_Budget" REAL, "Headcount_Cap" INTEGER, "Region" TEXT);
INSERT INTO nc_mb6bluv9tcevshgm VALUES(1,'2026-12-11 04:34:46.892+00:00','2026-12-11 04:34:46.892+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','Platform Engineering','ENG-PLT','CC-101',4200000.0,30,'Global');
INSERT INTO nc_mb6bluv9tcevshgm VALUES(2,'2026-12-11 04:34:46.892+00:00','2026-12-11 04:34:46.892+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','AI & Data Science','ENG-AI','CC-102',3100000.0,20,'North America');
INSERT INTO nc_mb6bluv9tcevshgm VALUES(3,'2026-12-11 04:34:46.892+00:00','2026-12-11 04:34:46.892+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','Cloud Infrastructure & SRE','OPS-SRE','CC-201',2800000.0,18,'Global');
INSERT INTO nc_mb6bluv9tcevshgm VALUES(4,'2026-12-11 04:34:46.892+00:00','2026-12-11 04:34:46.892+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','Product & Design','PRD-UX','CC-301',1900000.0,15,'EMEA');
INSERT INTO nc_mb6bluv9tcevshgm VALUES(5,'2026-12-11 04:34:46.892+00:00','2026-12-11 04:34:46.892+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','Enterprise Solutions','SOL-ENT','CC-401',2400000.0,22,'North America');
INSERT INTO nc_mb6bluv9tcevshgm VALUES(6,'2026-12-11 04:34:46.892+00:00','2026-12-11 04:34:46.892+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','Customer Reliability','SUP-REL','CC-501',1500000.0,16,'APAC');
CREATE TABLE IF NOT EXISTS "nc_m5fwnmeiuklyxba2" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Full_Name" TEXT, "Email" TEXT, "Role" TEXT, "Level" TEXT, "Annual_Salary" REAL, "Hire_Date" TEXT, "Active" INTEGER, "Skills" TEXT);
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(1,'2026-12-11 04:34:46.893+00:00','2026-12-11 04:34:46.893+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','Elena Vance','elena.vance@globaltech.io','VP','L8',295000.0,'2019-03-11',1,'Product Strategy,Distributed Systems');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(2,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','Marcus Chen','marcus.chen@globaltech.io','Director','L7',245000.0,'2020-01-15',1,'Go,Kubernetes,Distributed Systems');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(3,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','Priya Nair','priya.nair@globaltech.io','Director','L7',240000.0,'2020-06-01',1,'Python,ML/AI,PostgreSQL');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(4,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','David Kowalski','david.kowalski@globaltech.io','Director','L7',230000.0,'2020-09-14',1,'Terraform,Kubernetes,Go');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(5,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','Sofia Lindqvist','sofia.lindqvist@globaltech.io','Director','L7',225000.0,'2021-02-08',1,'Figma,Product Strategy,React');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(6,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','Julian Brooks','julian.brooks@globaltech.io','Director','L7',235000.0,'2019-11-20',1,'Product Strategy,PostgreSQL');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(7,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','Amina Al-Mansoor','amina.mansoor@globaltech.io','Engineering Manager','L6',205000.0,'2021-05-10',1,'Python,TypeScript,PostgreSQL');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(8,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','Lucas Ferreira','lucas.ferreira@globaltech.io','Staff Engineer','L6',210000.0,'2021-07-19',1,'Go,Distributed Systems,Kubernetes');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(9,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','Hannah O''Connor','hannah.oconnor@globaltech.io','Senior Engineer','L5',172000.0,'2022-03-01',1,'TypeScript,React,PostgreSQL');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(10,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','Kenji Takahashi','kenji.takahashi@globaltech.io','Senior Engineer','L5',176000.0,'2022-04-18',1,'Go,Python,PostgreSQL');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(11,'2026-12-11 04:34:46.894+00:00','2026-12-11 04:34:46.894+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',11.0,0,'{}','Nadia Petrova','nadia.petrova@globaltech.io','Staff Engineer','L6',215000.0,'2021-08-23',1,'Python,ML/AI,Distributed Systems');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(12,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',12.0,0,'{}','Omar Farooq','omar.farooq@globaltech.io','Senior Engineer','L5',178000.0,'2022-06-13',1,'Python,ML/AI,TypeScript');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(13,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',13.0,0,'{}','Claire Beaumont','claire.beaumont@globaltech.io','Senior Engineer','L5',170000.0,'2023-01-09',1,'Python,PostgreSQL');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(14,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',14.0,0,'{}','Rohan Deshmukh','rohan.deshmukh@globaltech.io','SRE','L5',168000.0,'2022-02-14',1,'Kubernetes,Terraform,Go');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(15,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',15.0,0,'{}','Megan Gallagher','megan.gallagher@globaltech.io','SRE','L4',145000.0,'2023-05-22',1,'Kubernetes,Terraform,Python');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(16,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',16.0,0,'{}','Tariq Hassan','tariq.hassan@globaltech.io','Product Manager','L5',165000.0,'2022-08-01',1,'Product Strategy,Figma');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(17,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',17.0,0,'{}','Mei-Ling Zhou','meiling.zhou@globaltech.io','Designer','L5',158000.0,'2022-09-12',1,'Figma,React,TypeScript');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(18,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',18.0,0,'{}','Victor Alvarez','victor.alvarez@globaltech.io','Solutions Architect','L6',195000.0,'2021-10-04',1,'PostgreSQL,Kubernetes,Python');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(19,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',19.0,0,'{}','Rachel Goldstein','rachel.goldstein@globaltech.io','Account Executive','L5',160000.0,'2022-11-07',1,'Product Strategy');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(20,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',20.0,0,'{}','Samuel Adeyemi','samuel.adeyemi@globaltech.io','Account Executive','L5',155000.0,'2023-02-20',1,'Product Strategy');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(21,'2026-12-11 04:34:46.895+00:00','2026-12-11 04:34:46.895+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',21.0,0,'{}','Ananya Sharma','ananya.sharma@globaltech.io','SRE','L5',162000.0,'2022-07-11',1,'Python,Kubernetes,PostgreSQL');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(22,'2026-12-11 04:34:46.896+00:00','2026-12-11 04:34:46.896+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',22.0,0,'{}','Liam Campbell','liam.campbell@globaltech.io','Senior Engineer','L4',142000.0,'2023-08-14',1,'TypeScript,Python,PostgreSQL');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(23,'2026-12-11 04:34:46.896+00:00','2026-12-11 04:34:46.896+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',23.0,0,'{}','Chloe Martin','chloe.martin@globaltech.io','Designer','L4',138000.0,'2024-01-15',1,'Figma,React');
INSERT INTO nc_m5fwnmeiuklyxba2 VALUES(24,'2026-12-11 04:34:46.896+00:00','2026-12-11 04:34:46.896+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',24.0,0,'{}','Noah Lindholm','noah.lindholm@globaltech.io','Senior Engineer','L4',148000.0,'2024-03-04',1,'Go,TypeScript');
CREATE TABLE IF NOT EXISTS "nc_mso8e8y3yydxc9aj" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Company_Name" TEXT, "Industry" TEXT, "Tier" TEXT, "Website" TEXT, "Primary_Contact" TEXT, "Contact_Email" TEXT, "ARR" REAL, "NPS_Rating" REAL, "Region" TEXT);
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(1,'2026-12-11 04:34:46.932+00:00','2026-12-11 04:34:46.932+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','Meridian Financial Group','FinTech','Strategic','https://meridianfin.example.com','Katherine Pierce','kpierce@meridianfin.example.com',1450000.0,5.0,'North America');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(2,'2026-12-11 04:34:46.932+00:00','2026-12-11 04:34:46.932+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','Helios BioLabs','HealthTech','Enterprise','https://heliosbio.example.com','Dr. Aris Thorne','athorne@heliosbio.example.com',820000.0,4.0,'North America');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(3,'2026-12-11 04:34:46.932+00:00','2026-12-11 04:34:46.932+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','Nordic Freight Systems','Logistics','Enterprise','https://nordicfreight.example.com','Soren Lind','slind@nordicfreight.example.com',690000.0,5.0,'EMEA');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(4,'2026-12-11 04:34:46.932+00:00','2026-12-11 04:34:46.932+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','Vanguard Retail Cloud','E-Commerce','Strategic','https://vanguardretail.example.com','Maya Lin','mlin@vanguardretail.example.com',1180000.0,4.0,'APAC');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(5,'2026-12-11 04:34:46.932+00:00','2026-12-11 04:34:46.932+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','Sentinel CyberDefense','Cybersecurity','Enterprise','https://sentinelcyber.example.com','Derek Vance','dvance@sentinelcyber.example.com',740000.0,5.0,'North America');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(6,'2026-12-11 04:34:46.932+00:00','2026-12-11 04:34:46.932+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','Aether Robotics AI','AI/ML','Growth','https://aetherai.example.com','Lina Park','lpark@aetherai.example.com',380000.0,4.0,'APAC');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(7,'2026-12-11 04:34:46.932+00:00','2026-12-11 04:34:46.932+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','Celtic Payments Ltd','FinTech','Enterprise','https://celticpay.example.com','Sean Byrne','sbyrne@celticpay.example.com',610000.0,3.0,'EMEA');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(8,'2026-12-11 04:34:46.933+00:00','2026-12-11 04:34:46.933+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','Apex Commerce Hub','E-Commerce','Growth','https://apexhub.example.com','Tessa Wright','twright@apexhub.example.com',295000.0,4.0,'North America');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(9,'2026-12-11 04:34:46.933+00:00','2026-12-11 04:34:46.933+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','Kestrel Cloud Ops','Enterprise SaaS','Enterprise','https://kestrelops.example.com','Henrik Solberg','hsolberg@kestrelops.example.com',540000.0,5.0,'EMEA');
INSERT INTO nc_mso8e8y3yydxc9aj VALUES(10,'2026-12-11 04:34:46.933+00:00','2026-12-11 04:34:46.933+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','Pulse MedTech','HealthTech','Growth','https://pulsemed.example.com','Nora Alvarez','nalvarez@pulsemed.example.com',310000.0,4.0,'North America');
CREATE TABLE IF NOT EXISTS "nc_mphivvqznk5lnsam" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Contract_Code" TEXT, "Status" TEXT, "SLA_Tier" TEXT, "Start_Date" TEXT, "End_Date" TEXT, "Total_Value" REAL, "Auto_Renew" INTEGER);
INSERT INTO nc_mphivvqznk5lnsam VALUES(1,'2026-12-11 04:34:46.947+00:00','2026-12-11 04:34:46.947+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','CTR-2026-001','Active','Platinum_99.99%','2026-01-01','2027-12-31',1450000.0,1);
INSERT INTO nc_mphivvqznk5lnsam VALUES(2,'2026-12-11 04:34:46.947+00:00','2026-12-11 04:34:46.947+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','CTR-2026-002','Active','Gold_99.95%','2026-02-01','2027-01-31',820000.0,1);
INSERT INTO nc_mphivvqznk5lnsam VALUES(3,'2026-12-11 04:34:46.947+00:00','2026-12-11 04:34:46.947+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','CTR-2026-003','Active','Gold_99.95%','2026-03-15','2027-03-14',690000.0,0);
INSERT INTO nc_mphivvqznk5lnsam VALUES(4,'2026-12-11 04:34:46.947+00:00','2026-12-11 04:34:46.947+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','CTR-2026-004','Active','Platinum_99.99%','2026-01-15','2028-01-14',1180000.0,1);
INSERT INTO nc_mphivvqznk5lnsam VALUES(5,'2026-12-11 04:34:46.947+00:00','2026-12-11 04:34:46.947+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','CTR-2026-005','Renewal_Pending','Gold_99.95%','2025-04-01','2026-12-31',740000.0,1);
INSERT INTO nc_mphivvqznk5lnsam VALUES(6,'2026-12-11 04:34:46.947+00:00','2026-12-11 04:34:46.947+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','CTR-2026-006','Active','Silver_99.9%','2026-05-01','2027-04-30',380000.0,0);
INSERT INTO nc_mphivvqznk5lnsam VALUES(7,'2026-12-11 04:34:46.947+00:00','2026-12-11 04:34:46.947+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','CTR-2026-007','Active','Gold_99.95%','2026-04-01','2027-03-31',610000.0,1);
INSERT INTO nc_mphivvqznk5lnsam VALUES(8,'2026-12-11 04:34:46.948+00:00','2026-12-11 04:34:46.948+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','CTR-2026-008','Active','Silver_99.9%','2026-06-01','2027-05-31',295000.0,0);
INSERT INTO nc_mphivvqznk5lnsam VALUES(9,'2026-12-11 04:34:46.948+00:00','2026-12-11 04:34:46.948+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','CTR-2026-009','Active','Gold_99.95%','2026-03-01','2027-02-28',540000.0,1);
INSERT INTO nc_mphivvqznk5lnsam VALUES(10,'2026-12-11 04:34:46.948+00:00','2026-12-11 04:34:46.948+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','CTR-2026-010','Draft','Silver_99.9%','2026-12-15','2027-12-14',310000.0,0);
INSERT INTO nc_mphivvqznk5lnsam VALUES(11,'2026-12-11 04:34:46.948+00:00','2026-12-11 04:34:46.948+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',11.0,0,'{}','CTR-2025-011','Expired','Silver_99.9%','2025-01-01','2025-12-31',420000.0,0);
INSERT INTO nc_mphivvqznk5lnsam VALUES(12,'2026-12-11 04:34:46.948+00:00','2026-12-11 04:34:46.948+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',12.0,0,'{}','CTR-2026-012','Active','Platinum_99.99%','2026-07-01','2027-06-30',240000.0,1);
CREATE TABLE IF NOT EXISTS "nc_m93nw1p9555v0y9w" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Project_Name" TEXT, "Code" TEXT, "Status" TEXT, "Priority" TEXT, "Start_Date" TEXT, "Target_Date" TEXT, "Budget" REAL, "Completion_Pct" REAL);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(1,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','Meridian Core Ledger Migration','PRJ-MRD-01','Active','P0_Critical','2026-02-01','2026-12-20',620000.0,78.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(2,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','Meridian Real-Time Fraud ML','PRJ-MRD-02','At_Risk','P0_Critical','2026-04-15','2026-12-30',410000.0,54.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(3,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','Helios Genomic Pipeline v2','PRJ-HLS-01','Active','P1_High','2026-03-01','2027-01-31',390000.0,65.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(4,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','Nordic Fleet Telemetry Mesh','PRJ-NRD-01','Active','P1_High','2026-05-01','2027-02-15',340000.0,60.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(5,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','Vanguard Global Checkout Edge','PRJ-VNG-01','Active','P0_Critical','2026-02-15','2026-12-18',580000.0,88.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(6,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','Vanguard Design System Refresh','PRJ-VNG-02','Completed','P2_Medium','2026-01-10','2026-07-30',195000.0,100.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(7,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','Sentinel Zero-Trust Gateway','PRJ-SNT-01','Active','P1_High','2026-04-01','2027-01-15',450000.0,70.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(8,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','Aether LLM Inference Cluster','PRJ-AET-01','At_Risk','P0_Critical','2026-06-01','2026-12-28',290000.0,45.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(9,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','Celtic SEPA Instant Rail','PRJ-CLT-01','Active','P1_High','2026-05-15','2027-03-01',315000.0,52.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(10,'2026-12-11 04:34:46.968+00:00','2026-12-11 04:34:46.968+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','Apex Omnichannel Inventory','PRJ-APX-01','Planning','P2_Medium','2026-11-01','2027-05-01',210000.0,15.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(11,'2026-12-11 04:34:46.969+00:00','2026-12-11 04:34:46.969+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',11.0,0,'{}','Kestrel Multi-Region Failover','PRJ-KST-01','Active','P1_High','2026-04-20','2027-01-10',330000.0,74.0);
INSERT INTO nc_m93nw1p9555v0y9w VALUES(12,'2026-12-11 04:34:46.969+00:00','2026-12-11 04:34:46.969+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',12.0,0,'{}','Pulse HIPAA Vault Portal','PRJ-PLS-01','On_Hold','P3_Low','2026-07-01','2027-04-01',180000.0,25.0);
CREATE TABLE IF NOT EXISTS "nc_me1hq6kozbs9bz2j" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Assignment_Key" TEXT, "Role_On_Project" TEXT, "Allocation_Pct" REAL, "Hourly_Rate" REAL, "Billable" INTEGER);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(1,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','PRJ-MRD-01-KENJI','Tech_Lead',50.0,185.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(2,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','PRJ-MRD-01-AMINA','Backend_Eng',50.0,165.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(3,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','PRJ-MRD-01-MEGAN','Frontend_Eng',25.0,260.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(4,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','PRJ-MRD-02-SAMUEL','Backend_Eng',25.0,185.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(5,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','PRJ-MRD-02-LUCAS','Frontend_Eng',50.0,260.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(6,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','PRJ-MRD-02-AMINA','Infra_SRE',25.0,260.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(7,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','PRJ-HLS-01-CLAIRE','Frontend_Eng',100.0,260.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(8,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','PRJ-HLS-01-SAMUEL','Infra_SRE',75.0,165.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(9,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','PRJ-HLS-01-ROHAN','PM',50.0,235.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(10,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','PRJ-NRD-01-MEI-LING','Infra_SRE',50.0,210.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(11,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',11.0,0,'{}','PRJ-NRD-01-MEGAN','PM',25.0,165.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(12,'2026-12-11 04:34:46.995+00:00','2026-12-11 04:34:46.995+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',12.0,0,'{}','PRJ-NRD-01-NADIA','QA_Lead',100.0,165.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(13,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',13.0,0,'{}','PRJ-VNG-01-VICTOR','PM',25.0,235.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(14,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',14.0,0,'{}','PRJ-VNG-01-NOAH','QA_Lead',25.0,235.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(15,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',15.0,0,'{}','PRJ-VNG-01-MEGAN','Architect',25.0,260.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(16,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',16.0,0,'{}','PRJ-VNG-02-TARIQ','QA_Lead',25.0,165.0,0);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(17,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',17.0,0,'{}','PRJ-VNG-02-VICTOR','Architect',50.0,210.0,0);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(18,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',18.0,0,'{}','PRJ-VNG-02-CLAIRE','Tech_Lead',25.0,185.0,0);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(19,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',19.0,0,'{}','PRJ-SNT-01-KENJI','Architect',100.0,210.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(20,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',20.0,0,'{}','PRJ-SNT-01-RACHEL','Tech_Lead',50.0,210.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(21,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',21.0,0,'{}','PRJ-SNT-01-MEGAN','Backend_Eng',75.0,185.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(22,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',22.0,0,'{}','PRJ-AET-01-MEGAN','Tech_Lead',50.0,185.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(23,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',23.0,0,'{}','PRJ-AET-01-HANNAH','Backend_Eng',100.0,235.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(24,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',24.0,0,'{}','PRJ-AET-01-OMAR','Frontend_Eng',75.0,260.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(25,'2026-12-11 04:34:46.996+00:00','2026-12-11 04:34:46.996+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',25.0,0,'{}','PRJ-CLT-01-ROHAN','Backend_Eng',50.0,165.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(26,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',26.0,0,'{}','PRJ-CLT-01-MEI-LING','Frontend_Eng',75.0,235.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(27,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',27.0,0,'{}','PRJ-CLT-01-LUCAS','Infra_SRE',75.0,165.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(28,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',28.0,0,'{}','PRJ-APX-01-CLAIRE','Frontend_Eng',100.0,235.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(29,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',29.0,0,'{}','PRJ-APX-01-MEI-LING','Infra_SRE',100.0,185.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(30,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',30.0,0,'{}','PRJ-APX-01-NOAH','PM',75.0,185.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(31,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',31.0,0,'{}','PRJ-KST-01-ROHAN','Infra_SRE',100.0,210.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(32,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',32.0,0,'{}','PRJ-KST-01-MEGAN','PM',50.0,185.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(33,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',33.0,0,'{}','PRJ-KST-01-SAMUEL','QA_Lead',100.0,165.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(34,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',34.0,0,'{}','PRJ-PLS-01-LUCAS','PM',50.0,235.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(35,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',35.0,0,'{}','PRJ-PLS-01-KENJI','QA_Lead',25.0,235.0,1);
INSERT INTO nc_me1hq6kozbs9bz2j VALUES(36,'2026-12-11 04:34:46.997+00:00','2026-12-11 04:34:46.997+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',36.0,0,'{}','PRJ-PLS-01-NADIA','Architect',100.0,260.0,1);
CREATE TABLE IF NOT EXISTS "nc_mfy076d09iledabx" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Title" TEXT, "Status" TEXT, "Priority" TEXT, "Story_Points" INTEGER, "Estimated_Hours" REAL, "Actual_Hours" REAL, "Due_Date" TEXT, "Tags" TEXT);
INSERT INTO nc_mfy076d09iledabx VALUES(1,'2026-12-11 04:34:47.047+00:00','2026-12-11 04:34:47.047+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','[PRJ-MRD-01] Design idempotent event schema','Done','High',5,16.0,14.5,'2026-11-01','Backend,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(2,'2026-12-11 04:34:47.047+00:00','2026-12-11 04:34:47.047+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','[PRJ-MRD-01] Provision multi-AZ Postgres cluster','Done','Urgent',8,24.0,26.0,'2026-11-08','Infra,Security');
INSERT INTO nc_mfy076d09iledabx VALUES(3,'2026-12-11 04:34:47.047+00:00','2026-12-11 04:34:47.047+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','[PRJ-MRD-01] Implement OAuth2 PKCE token exchange','In_Review','High',5,18.0,17.0,'2026-11-15','Security,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(4,'2026-12-11 04:34:47.047+00:00','2026-12-11 04:34:47.047+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','[PRJ-MRD-01] Build real-time streaming dashboard','In_Progress','Medium',8,30.0,19.5,'2026-11-22','Frontend,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(5,'2026-12-11 04:34:47.047+00:00','2026-12-11 04:34:47.047+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','[PRJ-MRD-02] Build real-time streaming dashboard','In_Progress','Medium',8,30.0,19.5,'2026-11-06','Frontend,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(6,'2026-12-11 04:34:47.047+00:00','2026-12-11 04:34:47.047+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','[PRJ-MRD-02] Load test 50k RPS edge gateway','Blocked','Urgent',13,40.0,12.0,'2026-11-13','Performance,Infra');
INSERT INTO nc_mfy076d09iledabx VALUES(7,'2026-12-11 04:34:47.047+00:00','2026-12-11 04:34:47.047+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','[PRJ-MRD-02] Fix race condition in webhook retry','In_Progress','Urgent',3,10.0,8.5,'2026-11-20','Bug,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(8,'2026-12-11 04:34:47.047+00:00','2026-12-11 04:34:47.047+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','[PRJ-MRD-02] Automate Terraform drift detection','Todo','Medium',5,14.0,0.0,'2026-11-27','Infra,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(9,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','[PRJ-HLS-01] Automate Terraform drift detection','Todo','Medium',5,14.0,0.0,'2026-11-11','Infra,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(10,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','[PRJ-HLS-01] Add SOC2 audit trail export','Backlog','Low',3,12.0,0.0,'2026-11-18','Security,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(11,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',11.0,0,'{}','[PRJ-HLS-01] Design idempotent event schema','Done','High',5,16.0,14.5,'2026-11-25','Backend,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(12,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',12.0,0,'{}','[PRJ-HLS-01] Provision multi-AZ Postgres cluster','Done','Urgent',8,24.0,26.0,'2026-12-02','Infra,Security');
INSERT INTO nc_mfy076d09iledabx VALUES(13,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',13.0,0,'{}','[PRJ-NRD-01] Provision multi-AZ Postgres cluster','Done','Urgent',8,24.0,26.0,'2026-11-16','Infra,Security');
INSERT INTO nc_mfy076d09iledabx VALUES(14,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',14.0,0,'{}','[PRJ-NRD-01] Implement OAuth2 PKCE token exchange','In_Review','High',5,18.0,17.0,'2026-11-23','Security,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(15,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',15.0,0,'{}','[PRJ-NRD-01] Build real-time streaming dashboard','In_Progress','Medium',8,30.0,19.5,'2026-11-30','Frontend,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(16,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',16.0,0,'{}','[PRJ-NRD-01] Load test 50k RPS edge gateway','Blocked','Urgent',13,40.0,12.0,'2026-12-07','Performance,Infra');
INSERT INTO nc_mfy076d09iledabx VALUES(17,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',17.0,0,'{}','[PRJ-VNG-01] Load test 50k RPS edge gateway','Blocked','Urgent',13,40.0,12.0,'2026-11-21','Performance,Infra');
INSERT INTO nc_mfy076d09iledabx VALUES(18,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',18.0,0,'{}','[PRJ-VNG-01] Fix race condition in webhook retry','In_Progress','Urgent',3,10.0,8.5,'2026-11-28','Bug,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(19,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',19.0,0,'{}','[PRJ-VNG-01] Automate Terraform drift detection','Todo','Medium',5,14.0,0.0,'2026-12-05','Infra,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(20,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',20.0,0,'{}','[PRJ-VNG-01] Add SOC2 audit trail export','Backlog','Low',3,12.0,0.0,'2026-12-12','Security,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(21,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',21.0,0,'{}','[PRJ-VNG-02] Add SOC2 audit trail export','Backlog','Low',3,12.0,0.0,'2026-11-26','Security,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(22,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',22.0,0,'{}','[PRJ-VNG-02] Design idempotent event schema','Done','High',5,16.0,14.5,'2026-12-03','Backend,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(23,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',23.0,0,'{}','[PRJ-VNG-02] Provision multi-AZ Postgres cluster','Done','Urgent',8,24.0,26.0,'2026-12-10','Infra,Security');
INSERT INTO nc_mfy076d09iledabx VALUES(24,'2026-12-11 04:34:47.048+00:00','2026-12-11 04:34:47.048+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',24.0,0,'{}','[PRJ-VNG-02] Implement OAuth2 PKCE token exchange','In_Review','High',5,18.0,17.0,'2026-12-17','Security,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(25,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',25.0,0,'{}','[PRJ-SNT-01] Implement OAuth2 PKCE token exchange','In_Review','High',5,18.0,17.0,'2026-12-01','Security,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(26,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',26.0,0,'{}','[PRJ-SNT-01] Build real-time streaming dashboard','In_Progress','Medium',8,30.0,19.5,'2026-12-08','Frontend,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(27,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',27.0,0,'{}','[PRJ-SNT-01] Load test 50k RPS edge gateway','Blocked','Urgent',13,40.0,12.0,'2026-12-15','Performance,Infra');
INSERT INTO nc_mfy076d09iledabx VALUES(28,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',28.0,0,'{}','[PRJ-SNT-01] Fix race condition in webhook retry','In_Progress','Urgent',3,10.0,8.5,'2026-12-22','Bug,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(29,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',29.0,0,'{}','[PRJ-AET-01] Fix race condition in webhook retry','In_Progress','Urgent',3,10.0,8.5,'2026-12-06','Bug,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(30,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',30.0,0,'{}','[PRJ-AET-01] Automate Terraform drift detection','Todo','Medium',5,14.0,0.0,'2026-12-13','Infra,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(31,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',31.0,0,'{}','[PRJ-AET-01] Add SOC2 audit trail export','Backlog','Low',3,12.0,0.0,'2026-12-20','Security,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(32,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',32.0,0,'{}','[PRJ-AET-01] Design idempotent event schema','Done','High',5,16.0,14.5,'2026-12-27','Backend,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(33,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',33.0,0,'{}','[PRJ-CLT-01] Design idempotent event schema','Done','High',5,16.0,14.5,'2026-12-11','Backend,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(34,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',34.0,0,'{}','[PRJ-CLT-01] Provision multi-AZ Postgres cluster','Done','Urgent',8,24.0,26.0,'2026-12-18','Infra,Security');
INSERT INTO nc_mfy076d09iledabx VALUES(35,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',35.0,0,'{}','[PRJ-CLT-01] Implement OAuth2 PKCE token exchange','In_Review','High',5,18.0,17.0,'2026-12-25','Security,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(36,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',36.0,0,'{}','[PRJ-CLT-01] Build real-time streaming dashboard','In_Progress','Medium',8,30.0,19.5,'2027-01-01','Frontend,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(37,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',37.0,0,'{}','[PRJ-APX-01] Build real-time streaming dashboard','In_Progress','Medium',8,30.0,19.5,'2026-12-16','Frontend,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(38,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',38.0,0,'{}','[PRJ-APX-01] Load test 50k RPS edge gateway','Blocked','Urgent',13,40.0,12.0,'2026-12-23','Performance,Infra');
INSERT INTO nc_mfy076d09iledabx VALUES(39,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',39.0,0,'{}','[PRJ-APX-01] Fix race condition in webhook retry','In_Progress','Urgent',3,10.0,8.5,'2026-12-30','Bug,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(40,'2026-12-11 04:34:47.049+00:00','2026-12-11 04:34:47.049+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',40.0,0,'{}','[PRJ-APX-01] Automate Terraform drift detection','Todo','Medium',5,14.0,0.0,'2027-01-06','Infra,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(41,'2026-12-11 04:34:47.050+00:00','2026-12-11 04:34:47.050+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',41.0,0,'{}','[PRJ-KST-01] Automate Terraform drift detection','Todo','Medium',5,14.0,0.0,'2026-12-21','Infra,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(42,'2026-12-11 04:34:47.050+00:00','2026-12-11 04:34:47.050+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',42.0,0,'{}','[PRJ-KST-01] Add SOC2 audit trail export','Backlog','Low',3,12.0,0.0,'2026-12-28','Security,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(43,'2026-12-11 04:34:47.050+00:00','2026-12-11 04:34:47.050+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',43.0,0,'{}','[PRJ-KST-01] Design idempotent event schema','Done','High',5,16.0,14.5,'2027-01-04','Backend,TechDebt');
INSERT INTO nc_mfy076d09iledabx VALUES(44,'2026-12-11 04:34:47.050+00:00','2026-12-11 04:34:47.050+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',44.0,0,'{}','[PRJ-KST-01] Provision multi-AZ Postgres cluster','Done','Urgent',8,24.0,26.0,'2027-01-11','Infra,Security');
INSERT INTO nc_mfy076d09iledabx VALUES(45,'2026-12-11 04:34:47.050+00:00','2026-12-11 04:34:47.050+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',45.0,0,'{}','[PRJ-PLS-01] Provision multi-AZ Postgres cluster','Done','Urgent',8,24.0,26.0,'2026-12-26','Infra,Security');
INSERT INTO nc_mfy076d09iledabx VALUES(46,'2026-12-11 04:34:47.050+00:00','2026-12-11 04:34:47.050+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',46.0,0,'{}','[PRJ-PLS-01] Implement OAuth2 PKCE token exchange','In_Review','High',5,18.0,17.0,'2027-01-02','Security,Backend');
INSERT INTO nc_mfy076d09iledabx VALUES(47,'2026-12-11 04:34:47.050+00:00','2026-12-11 04:34:47.050+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',47.0,0,'{}','[PRJ-PLS-01] Build real-time streaming dashboard','In_Progress','Medium',8,30.0,19.5,'2027-01-09','Frontend,Feature');
INSERT INTO nc_mfy076d09iledabx VALUES(48,'2026-12-11 04:34:47.050+00:00','2026-12-11 04:34:47.050+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',48.0,0,'{}','[PRJ-PLS-01] Load test 50k RPS edge gateway','Blocked','Urgent',13,40.0,12.0,'2027-01-16','Performance,Infra');
CREATE TABLE IF NOT EXISTS "nc_mk1z1m2i9feqf6fw" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "SKU" TEXT, "Product_Name" TEXT, "Category" TEXT, "Unit_Price" REAL, "Billing_Cycle" TEXT, "Active" INTEGER);
INSERT INTO nc_mk1z1m2i9feqf6fw VALUES(1,'2026-12-11 04:34:46.940+00:00','2026-12-11 04:34:46.940+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','PLT-CORE-ENT','GlobalTech Core Platform (Enterprise)','Cloud_Platform',12000.0,'Monthly',1);
INSERT INTO nc_mk1z1m2i9feqf6fw VALUES(2,'2026-12-11 04:34:46.941+00:00','2026-12-11 04:34:46.941+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','AI-COPILOT-PRO','Autonomous Workflow & AI Copilot','API_Addon',4500.0,'Monthly',1);
INSERT INTO nc_mk1z1m2i9feqf6fw VALUES(3,'2026-12-11 04:34:46.941+00:00','2026-12-11 04:34:46.941+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','SEC-ZERO-TRUST','Zero-Trust Audit & Compliance Pack','Security_Suite',3200.0,'Monthly',1);
INSERT INTO nc_mk1z1m2i9feqf6fw VALUES(4,'2026-12-11 04:34:46.941+00:00','2026-12-11 04:34:46.941+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','SRE-SLA-PLAT','24/7 Dedicated SRE & Platinum SLA','Support_Pack',6000.0,'Monthly',1);
INSERT INTO nc_mk1z1m2i9feqf6fw VALUES(5,'2026-12-11 04:34:46.941+00:00','2026-12-11 04:34:46.941+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','API-EDGE-GW','High-Throughput Edge API Gateway','API_Addon',2800.0,'Monthly',1);
INSERT INTO nc_mk1z1m2i9feqf6fw VALUES(6,'2026-12-11 04:34:46.941+00:00','2026-12-11 04:34:46.941+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','UX-DESIGN-SYS','White-Label UI Component Kit','Cloud_Platform',18000.0,'Annual',1);
INSERT INTO nc_mk1z1m2i9feqf6fw VALUES(7,'2026-12-11 04:34:46.941+00:00','2026-12-11 04:34:46.941+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','ARCH-ONBOARD','Enterprise Architecture Onboarding','Consulting_Pack',25000.0,'One_Time',1);
INSERT INTO nc_mk1z1m2i9feqf6fw VALUES(8,'2026-12-11 04:34:46.941+00:00','2026-12-11 04:34:46.941+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','DATA-LAKE-SYNC','Real-Time CDC Warehouse Connector','API_Addon',3500.0,'Monthly',1);
CREATE TABLE IF NOT EXISTS "nc_ml4fw90skive56gm" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Invoice_Number" TEXT, "Issue_Date" TEXT, "Due_Date" TEXT, "Status" TEXT, "Tax_Rate_Pct" REAL, "Notes" TEXT);
INSERT INTO nc_ml4fw90skive56gm VALUES(1,'2026-12-11 04:34:47.124+00:00','2026-12-11 04:34:47.124+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','INV-2026-1001','2026-10-01','2026-10-31','Paid',8.5,'Q4 Enterprise Platform & SRE retainer');
INSERT INTO nc_ml4fw90skive56gm VALUES(2,'2026-12-11 04:34:47.124+00:00','2026-12-11 04:34:47.124+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','INV-2026-1002','2026-11-01','2026-11-30','Paid',8.5,'November recurring subscription');
INSERT INTO nc_ml4fw90skive56gm VALUES(3,'2026-12-11 04:34:47.124+00:00','2026-12-11 04:34:47.124+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','INV-2026-1003','2026-12-01','2026-12-31','Sent',8.5,'December recurring + AI Copilot seats');
INSERT INTO nc_ml4fw90skive56gm VALUES(4,'2026-12-11 04:34:47.124+00:00','2026-12-11 04:34:47.124+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','INV-2026-1004','2026-10-15','2026-11-14','Paid',0.0,'Genomic pipeline data connector');
INSERT INTO nc_ml4fw90skive56gm VALUES(5,'2026-12-11 04:34:47.125+00:00','2026-12-11 04:34:47.125+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','INV-2026-1005','2026-11-15','2026-12-15','Overdue',0.0,'Follow-up sent to AP department');
INSERT INTO nc_ml4fw90skive56gm VALUES(6,'2026-12-11 04:34:47.125+00:00','2026-12-11 04:34:47.125+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','INV-2026-1006','2026-11-01','2026-11-30','Paid',20.0,'EMEA VAT included');
INSERT INTO nc_ml4fw90skive56gm VALUES(7,'2026-12-11 04:34:47.125+00:00','2026-12-11 04:34:47.125+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','INV-2026-1007','2026-12-01','2026-12-31','Sent',20.0,'Monthly platform + edge gateway');
INSERT INTO nc_ml4fw90skive56gm VALUES(8,'2026-12-11 04:34:47.125+00:00','2026-12-11 04:34:47.125+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','INV-2026-1008','2026-10-01','2026-10-31','Paid',10.0,'Design System annual + Core Platform');
INSERT INTO nc_ml4fw90skive56gm VALUES(9,'2026-12-11 04:34:47.125+00:00','2026-12-11 04:34:47.125+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','INV-2026-1009','2026-11-01','2026-11-30','Paid',10.0,'APAC edge scaling add-on');
INSERT INTO nc_ml4fw90skive56gm VALUES(10,'2026-12-11 04:34:47.125+00:00','2026-12-11 04:34:47.125+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','INV-2026-1010','2026-11-10','2026-12-10','Overdue',8.5,'Zero-Trust Security Suite Q4');
INSERT INTO nc_ml4fw90skive56gm VALUES(11,'2026-12-11 04:34:47.125+00:00','2026-12-11 04:34:47.125+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',11.0,0,'{}','INV-2026-1011','2026-12-05','2027-01-04','Draft',0.0,'Pending PO number from customer');
INSERT INTO nc_ml4fw90skive56gm VALUES(12,'2026-12-11 04:34:47.125+00:00','2026-12-11 04:34:47.125+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',12.0,0,'{}','INV-2026-1012','2026-11-20','2026-12-20','Sent',23.0,'SEPA Instant Rail consulting');
CREATE TABLE IF NOT EXISTS "nc_mic1q35ho6m82bfu" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Line_Description" TEXT, "Quantity" INTEGER, "Unit_Price" REAL, "Discount_Pct" REAL, "Line_Total" REAL);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(1,'2026-12-11 04:34:47.143+00:00','2026-12-11 04:34:47.143+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','Enterprise Architecture Onboarding (2x)',2,25000.0,5.0,47500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(2,'2026-12-11 04:34:47.143+00:00','2026-12-11 04:34:47.143+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','Autonomous Workflow & AI Copilot (5x)',5,4500.0,5.0,21375.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(3,'2026-12-11 04:34:47.143+00:00','2026-12-11 04:34:47.143+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','High-Throughput Edge API Gateway (5x)',5,2800.0,10.0,12600.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(4,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','24/7 Dedicated SRE & Platinum SLA (1x)',1,6000.0,5.0,5700.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(5,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','Autonomous Workflow & AI Copilot (1x)',1,4500.0,0.0,4500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(6,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','GlobalTech Core Platform (Enterprise) (1x)',1,12000.0,0.0,12000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(7,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','Real-Time CDC Warehouse Connector (1x)',1,3500.0,0.0,3500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(8,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','Autonomous Workflow & AI Copilot (3x)',3,4500.0,10.0,12150.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(9,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','High-Throughput Edge API Gateway (2x)',2,2800.0,0.0,5600.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(10,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','Real-Time CDC Warehouse Connector (5x)',5,3500.0,0.0,17500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(11,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',11.0,0,'{}','Enterprise Architecture Onboarding (1x)',1,25000.0,10.0,22500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(12,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',12.0,0,'{}','Autonomous Workflow & AI Copilot (3x)',3,4500.0,10.0,12150.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(13,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',13.0,0,'{}','GlobalTech Core Platform (Enterprise) (5x)',5,12000.0,10.0,54000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(14,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',14.0,0,'{}','Autonomous Workflow & AI Copilot (5x)',5,4500.0,5.0,21375.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(15,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',15.0,0,'{}','GlobalTech Core Platform (Enterprise) (1x)',1,12000.0,0.0,12000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(16,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',16.0,0,'{}','24/7 Dedicated SRE & Platinum SLA (5x)',5,6000.0,0.0,30000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(17,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',17.0,0,'{}','High-Throughput Edge API Gateway (5x)',5,2800.0,0.0,14000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(18,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',18.0,0,'{}','Real-Time CDC Warehouse Connector (5x)',5,3500.0,0.0,17500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(19,'2026-12-11 04:34:47.144+00:00','2026-12-11 04:34:47.144+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',19.0,0,'{}','Autonomous Workflow & AI Copilot (1x)',1,4500.0,0.0,4500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(20,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',20.0,0,'{}','GlobalTech Core Platform (Enterprise) (1x)',1,12000.0,0.0,12000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(21,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',21.0,0,'{}','Enterprise Architecture Onboarding (5x)',5,25000.0,0.0,125000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(22,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',22.0,0,'{}','24/7 Dedicated SRE & Platinum SLA (5x)',5,6000.0,0.0,30000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(23,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',23.0,0,'{}','Enterprise Architecture Onboarding (5x)',5,25000.0,5.0,118750.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(24,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',24.0,0,'{}','GlobalTech Core Platform (Enterprise) (5x)',5,12000.0,5.0,57000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(25,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',25.0,0,'{}','Real-Time CDC Warehouse Connector (3x)',3,3500.0,0.0,10500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(26,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',26.0,0,'{}','Autonomous Workflow & AI Copilot (1x)',1,4500.0,0.0,4500.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(27,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',27.0,0,'{}','Enterprise Architecture Onboarding (3x)',3,25000.0,0.0,75000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(28,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',28.0,0,'{}','Real-Time CDC Warehouse Connector (2x)',2,3500.0,0.0,7000.0);
INSERT INTO nc_mic1q35ho6m82bfu VALUES(29,'2026-12-11 04:34:47.145+00:00','2026-12-11 04:34:47.145+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',29.0,0,'{}','High-Throughput Edge API Gateway (1x)',1,2800.0,0.0,2800.0);
CREATE TABLE IF NOT EXISTS "nc_m1zcu8g2xpv8h6fn" ("id" INTEGER PRIMARY KEY AUTOINCREMENT, "created_at" TEXT, "updated_at" TEXT, "created_by" TEXT, "updated_by" TEXT, "nc_order" REAL, "__nc_deleted" INTEGER DEFAULT 0, "nc_row_meta" TEXT, "Ticket_Key" TEXT, "Subject" TEXT, "Severity" TEXT, "Status" TEXT, "Created_At_1" TEXT, "CSAT_Rating" REAL);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(1,'2026-12-11 04:34:47.187+00:00','2026-12-11 04:34:47.187+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',1.0,0,'{}','TKT-401','Latency spike on EU-West webhook consumer','Sev2_Degraded','Investigating','2026-12-08T10:15:00Z',4.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(2,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',2.0,0,'{}','TKT-402','SSO SAML metadata rotation failing','Sev1_Outage','Resolved','2026-12-01T08:40:00Z',5.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(3,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',3.0,0,'{}','TKT-403','Postgres read replica lag > 30s','Sev2_Degraded','Open','2026-12-10T14:22:00Z',3.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(4,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',4.0,0,'{}','TKT-404','Export CSV timeout on 500k rows','Sev3_Normal','Waiting_Customer','2026-12-05T16:05:00Z',4.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(5,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',5.0,0,'{}','TKT-405','API rate limit headers missing on v2','Sev4_Question','Closed','2026-11-28T11:30:00Z',5.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(6,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',6.0,0,'{}','TKT-406','GPU node autoscaler stuck in pending','Sev1_Outage','Investigating','2026-12-10T19:10:00Z',2.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(7,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',7.0,0,'{}','TKT-407','SEPA XML encoding mismatch on umlauts','Sev3_Normal','Open','2026-12-09T09:00:00Z',4.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(8,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',8.0,0,'{}','TKT-408','Multi-region DNS failover drill verification','Sev4_Question','Resolved','2026-12-03T13:45:00Z',5.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(9,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',9.0,0,'{}','TKT-409','TLS 1.3 cipher suite compliance check','Sev3_Normal','Closed','2026-11-25T15:20:00Z',5.0);
INSERT INTO nc_m1zcu8g2xpv8h6fn VALUES(10,'2026-12-11 04:34:47.188+00:00','2026-12-11 04:34:47.188+00:00','utd8y6cv6wre15pw','utd8y6cv6wre15pw',10.0,0,'{}','TKT-410','CDC connector offset reset after schema alter','Sev2_Degraded','Investigating','2026-12-10T21:05:00Z',3.0);
CREATE TABLE IF NOT EXISTS "nc_rel_rs6vt4rx63s2p" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(1,1);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(1,2);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(2,3);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(3,4);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(4,5);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(5,6);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(1,7);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(1,8);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(1,9);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(1,10);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(2,11);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(2,12);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(2,13);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(3,14);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(3,15);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(4,16);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(4,17);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(5,18);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(5,19);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(5,20);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(6,21);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(6,22);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(4,23);
INSERT INTO nc_rel_rs6vt4rx63s2p VALUES(1,24);
CREATE TABLE IF NOT EXISTS "nc_rel_rd4b8vslt087a" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rd4b8vslt087a VALUES(1,1);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(2,2);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(2,3);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(3,4);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(1,5);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(4,6);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(3,7);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(2,8);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(1,9);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(5,10);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(3,11);
INSERT INTO nc_rel_rd4b8vslt087a VALUES(4,12);
CREATE TABLE IF NOT EXISTS "nc_rel_rcuz5j4knw69j" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rcuz5j4knw69j VALUES(1,1);
INSERT INTO nc_rel_rcuz5j4knw69j VALUES(2,2);
INSERT INTO nc_rel_rcuz5j4knw69j VALUES(3,3);
INSERT INTO nc_rel_rcuz5j4knw69j VALUES(3,4);
INSERT INTO nc_rel_rcuz5j4knw69j VALUES(1,5);
INSERT INTO nc_rel_rcuz5j4knw69j VALUES(4,6);
INSERT INTO nc_rel_rcuz5j4knw69j VALUES(5,7);
INSERT INTO nc_rel_rcuz5j4knw69j VALUES(2,8);
CREATE TABLE IF NOT EXISTS "nc_rel_r6d94xlg4cqa8" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(1,2);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(1,3);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(1,4);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(1,5);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(1,6);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(2,7);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(7,8);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(7,9);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(7,10);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(3,11);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(3,12);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(3,13);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(4,14);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(4,15);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(5,16);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(5,17);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(6,18);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(6,19);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(6,20);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(4,21);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(4,22);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(5,23);
INSERT INTO nc_rel_r6d94xlg4cqa8 VALUES(7,24);
CREATE TABLE IF NOT EXISTS "nc_rel_r0wp9nrl4cimv" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(19,1);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(20,2);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(19,3);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(20,4);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(18,5);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(20,6);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(19,7);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(20,8);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(18,9);
INSERT INTO nc_rel_r0wp9nrl4cimv VALUES(20,10);
CREATE TABLE IF NOT EXISTS "nc_rel_ryo8xiyym7x8v" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(6,1);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(6,2);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(19,3);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(6,4);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(18,5);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(20,6);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(19,7);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(20,8);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(18,9);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(20,10);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(6,11);
INSERT INTO nc_rel_ryo8xiyym7x8v VALUES(6,12);
CREATE TABLE IF NOT EXISTS "nc_rel_rxg0a5y5uf36o" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(8,1);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(11,2);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(3,3);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(14,4);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(7,5);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(5,6);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(4,7);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(11,8);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(9,9);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(18,10);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(14,11);
INSERT INTO nc_rel_rxg0a5y5uf36o VALUES(16,12);
CREATE TABLE IF NOT EXISTS "nc_rel_r8ttcshg6astv" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_r8ttcshg6astv VALUES(21,1);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(23,2);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(15,3);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(24,4);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(7,5);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(10,6);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(24,7);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(15,8);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(17,9);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(10,10);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(16,11);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(20,12);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(12,13);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(21,14);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(7,15);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(15,16);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(23,17);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(12,18);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(23,19);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(10,20);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(16,21);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(23,22);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(13,23);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(11,24);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(18,25);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(12,26);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(24,27);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(23,28);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(7,29);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(17,30);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(22,31);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(7,32);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(10,33);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(18,34);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(16,35);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(14,36);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(8,37);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(14,38);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(9,39);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(9,40);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(22,41);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(9,42);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(24,43);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(11,44);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(11,45);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(22,46);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(24,47);
INSERT INTO nc_rel_r8ttcshg6astv VALUES(12,48);
CREATE TABLE IF NOT EXISTS "nc_rel_rq6cx1dm5shkf" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(10,1);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(7,2);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(15,3);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(20,4);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(8,5);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(7,6);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(13,7);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(20,8);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(14,9);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(17,10);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(15,11);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(11,12);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(18,13);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(24,14);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(15,15);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(16,16);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(18,17);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(13,18);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(10,19);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(19,20);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(15,21);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(15,22);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(9,23);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(12,24);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(14,25);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(17,26);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(8,27);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(13,28);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(17,29);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(24,30);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(14,31);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(15,32);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(20,33);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(8,34);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(10,35);
INSERT INTO nc_rel_rq6cx1dm5shkf VALUES(11,36);
CREATE TABLE IF NOT EXISTS "nc_rel_rz0mocdyg7qt9" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(21,1);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(14,2);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(21,3);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(22,4);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(22,5);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(15,6);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(9,7);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(14,8);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(15,9);
INSERT INTO nc_rel_rz0mocdyg7qt9 VALUES(12,10);
CREATE TABLE IF NOT EXISTS "nc_rel_riqksj5q5zh6j" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(1,1);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(2,2);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(3,3);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(4,4);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(5,5);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(6,6);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(7,7);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(8,8);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(9,9);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(10,10);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(1,11);
INSERT INTO nc_rel_riqksj5q5zh6j VALUES(4,12);
CREATE TABLE IF NOT EXISTS "nc_rel_rztm6yrphcjhj" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(1,1);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(1,2);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(2,3);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(3,4);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(4,5);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(4,6);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(5,7);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(6,8);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(7,9);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(8,10);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(9,11);
INSERT INTO nc_rel_rztm6yrphcjhj VALUES(10,12);
CREATE TABLE IF NOT EXISTS "nc_rel_rjolulkbsz57q" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rjolulkbsz57q VALUES(1,1);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(1,2);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(1,3);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(2,4);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(2,5);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(3,6);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(3,7);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(4,8);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(4,9);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(5,10);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(6,11);
INSERT INTO nc_rel_rjolulkbsz57q VALUES(7,12);
CREATE TABLE IF NOT EXISTS "nc_rel_rnw3mgox7of6u" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(1,1);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(5,2);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(1,3);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(2,4);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(4,5);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(6,6);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(7,7);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(9,8);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(5,9);
INSERT INTO nc_rel_rnw3mgox7of6u VALUES(2,10);
CREATE TABLE IF NOT EXISTS "nc_rel_rt68jt98wrc4h" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(1,1);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(1,2);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(1,3);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(2,4);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(2,5);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(3,6);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(3,7);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(4,8);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(12,9);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(5,10);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(6,11);
INSERT INTO nc_rel_rt68jt98wrc4h VALUES(7,12);
CREATE TABLE IF NOT EXISTS "nc_rel_rhft0mavekj6v" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rhft0mavekj6v VALUES(1,1);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(1,2);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(1,3);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(1,4);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(2,5);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(2,6);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(2,7);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(2,8);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(3,9);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(3,10);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(3,11);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(3,12);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(4,13);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(4,14);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(4,15);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(4,16);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(5,17);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(5,18);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(5,19);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(5,20);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(6,21);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(6,22);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(6,23);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(6,24);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(7,25);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(7,26);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(7,27);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(7,28);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(8,29);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(8,30);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(8,31);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(8,32);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(9,33);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(9,34);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(9,35);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(9,36);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(10,37);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(10,38);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(10,39);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(10,40);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(11,41);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(11,42);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(11,43);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(11,44);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(12,45);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(12,46);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(12,47);
INSERT INTO nc_rel_rhft0mavekj6v VALUES(12,48);
CREATE TABLE IF NOT EXISTS "nc_rel_rhdd8rbq2q8sd" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(1,1);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(1,2);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(1,3);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(2,4);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(2,5);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(2,6);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(3,7);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(3,8);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(3,9);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(4,10);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(4,11);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(4,12);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(5,13);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(5,14);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(5,15);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(6,16);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(6,17);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(6,18);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(7,19);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(7,20);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(7,21);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(8,22);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(8,23);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(8,24);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(9,25);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(9,26);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(9,27);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(10,28);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(10,29);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(10,30);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(11,31);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(11,32);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(11,33);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(12,34);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(12,35);
INSERT INTO nc_rel_rhdd8rbq2q8sd VALUES(12,36);
CREATE TABLE IF NOT EXISTS "nc_rel_rz5ov43x5w9ev" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(1,1);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(7,2);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(2,3);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(3,4);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(5,5);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(8,6);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(9,7);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(11,8);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(7,9);
INSERT INTO nc_rel_rz5ov43x5w9ev VALUES(3,10);
CREATE TABLE IF NOT EXISTS "nc_rel_r1vsq3l30xc5r" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(3,2);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(4,3);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(7,6);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(8,7);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(11,10);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(12,11);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(15,14);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(16,15);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(19,18);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(20,19);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(23,22);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(24,23);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(27,26);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(28,27);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(31,30);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(32,31);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(35,34);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(36,35);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(39,38);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(40,39);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(43,42);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(44,43);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(47,46);
INSERT INTO nc_rel_r1vsq3l30xc5r VALUES(48,47);
CREATE TABLE IF NOT EXISTS "nc_rel_rd8b7p24tq7b0" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(1,1);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(1,2);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(1,3);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(2,4);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(2,5);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(3,6);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(3,7);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(4,8);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(4,9);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(4,10);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(5,11);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(5,12);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(5,13);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(6,14);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(6,15);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(7,16);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(7,17);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(8,18);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(8,19);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(8,20);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(9,21);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(9,22);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(10,23);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(10,24);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(11,25);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(11,26);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(11,27);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(12,28);
INSERT INTO nc_rel_rd8b7p24tq7b0 VALUES(12,29);
CREATE TABLE IF NOT EXISTS "nc_rel_rflj3didtfjry" ("parent_id" INTEGER NOT NULL, "child_id" INTEGER NOT NULL, PRIMARY KEY ("parent_id", "child_id"));
INSERT INTO nc_rel_rflj3didtfjry VALUES(7,1);
INSERT INTO nc_rel_rflj3didtfjry VALUES(2,2);
INSERT INTO nc_rel_rflj3didtfjry VALUES(5,3);
INSERT INTO nc_rel_rflj3didtfjry VALUES(4,4);
INSERT INTO nc_rel_rflj3didtfjry VALUES(2,5);
INSERT INTO nc_rel_rflj3didtfjry VALUES(1,6);
INSERT INTO nc_rel_rflj3didtfjry VALUES(8,7);
INSERT INTO nc_rel_rflj3didtfjry VALUES(2,8);
INSERT INTO nc_rel_rflj3didtfjry VALUES(5,9);
INSERT INTO nc_rel_rflj3didtfjry VALUES(8,10);
INSERT INTO nc_rel_rflj3didtfjry VALUES(7,11);
INSERT INTO nc_rel_rflj3didtfjry VALUES(2,12);
INSERT INTO nc_rel_rflj3didtfjry VALUES(1,13);
INSERT INTO nc_rel_rflj3didtfjry VALUES(2,14);
INSERT INTO nc_rel_rflj3didtfjry VALUES(1,15);
INSERT INTO nc_rel_rflj3didtfjry VALUES(4,16);
INSERT INTO nc_rel_rflj3didtfjry VALUES(5,17);
INSERT INTO nc_rel_rflj3didtfjry VALUES(8,18);
INSERT INTO nc_rel_rflj3didtfjry VALUES(2,19);
INSERT INTO nc_rel_rflj3didtfjry VALUES(1,20);
INSERT INTO nc_rel_rflj3didtfjry VALUES(7,21);
INSERT INTO nc_rel_rflj3didtfjry VALUES(4,22);
INSERT INTO nc_rel_rflj3didtfjry VALUES(7,23);
INSERT INTO nc_rel_rflj3didtfjry VALUES(1,24);
INSERT INTO nc_rel_rflj3didtfjry VALUES(8,25);
INSERT INTO nc_rel_rflj3didtfjry VALUES(2,26);
INSERT INTO nc_rel_rflj3didtfjry VALUES(7,27);
INSERT INTO nc_rel_rflj3didtfjry VALUES(8,28);
INSERT INTO nc_rel_rflj3didtfjry VALUES(5,29);
PRAGMA writable_schema=ON;
CREATE TABLE IF NOT EXISTS sqlite_sequence(name,seq);
DELETE FROM sqlite_sequence;
INSERT INTO sqlite_sequence VALUES('nc_mb6bluv9tcevshgm',6);
INSERT INTO sqlite_sequence VALUES('nc_m5fwnmeiuklyxba2',24);
INSERT INTO sqlite_sequence VALUES('nc_mso8e8y3yydxc9aj',10);
INSERT INTO sqlite_sequence VALUES('nc_mk1z1m2i9feqf6fw',8);
INSERT INTO sqlite_sequence VALUES('nc_mphivvqznk5lnsam',12);
INSERT INTO sqlite_sequence VALUES('nc_m93nw1p9555v0y9w',12);
INSERT INTO sqlite_sequence VALUES('nc_me1hq6kozbs9bz2j',36);
INSERT INTO sqlite_sequence VALUES('nc_mfy076d09iledabx',48);
INSERT INTO sqlite_sequence VALUES('nc_ml4fw90skive56gm',12);
INSERT INTO sqlite_sequence VALUES('nc_mic1q35ho6m82bfu',29);
INSERT INTO sqlite_sequence VALUES('nc_m1zcu8g2xpv8h6fn',10);
CREATE INDEX nc_models_base_idx ON nc_models_v2(base_id, deleted);
CREATE INDEX nc_columns_model_idx ON nc_columns_v2(fk_model_id, "order");
CREATE INDEX nc_views_model_idx ON nc_views_v2(fk_model_id, "order");
CREATE INDEX "idx_rs6vt4rx63s2p_child" ON "nc_rel_rs6vt4rx63s2p" ("child_id");
CREATE INDEX "idx_rd4b8vslt087a_child" ON "nc_rel_rd4b8vslt087a" ("child_id");
CREATE INDEX "idx_rcuz5j4knw69j_child" ON "nc_rel_rcuz5j4knw69j" ("child_id");
CREATE INDEX "idx_r6d94xlg4cqa8_child" ON "nc_rel_r6d94xlg4cqa8" ("child_id");
CREATE INDEX "idx_r0wp9nrl4cimv_child" ON "nc_rel_r0wp9nrl4cimv" ("child_id");
CREATE INDEX "idx_ryo8xiyym7x8v_child" ON "nc_rel_ryo8xiyym7x8v" ("child_id");
CREATE INDEX "idx_rxg0a5y5uf36o_child" ON "nc_rel_rxg0a5y5uf36o" ("child_id");
CREATE INDEX "idx_r8ttcshg6astv_child" ON "nc_rel_r8ttcshg6astv" ("child_id");
CREATE INDEX "idx_rq6cx1dm5shkf_child" ON "nc_rel_rq6cx1dm5shkf" ("child_id");
CREATE INDEX "idx_rz0mocdyg7qt9_child" ON "nc_rel_rz0mocdyg7qt9" ("child_id");
CREATE INDEX "idx_riqksj5q5zh6j_child" ON "nc_rel_riqksj5q5zh6j" ("child_id");
CREATE INDEX "idx_rztm6yrphcjhj_child" ON "nc_rel_rztm6yrphcjhj" ("child_id");
CREATE INDEX "idx_rjolulkbsz57q_child" ON "nc_rel_rjolulkbsz57q" ("child_id");
CREATE INDEX "idx_rnw3mgox7of6u_child" ON "nc_rel_rnw3mgox7of6u" ("child_id");
CREATE INDEX "idx_rt68jt98wrc4h_child" ON "nc_rel_rt68jt98wrc4h" ("child_id");
CREATE INDEX "idx_rhft0mavekj6v_child" ON "nc_rel_rhft0mavekj6v" ("child_id");
CREATE INDEX "idx_rhdd8rbq2q8sd_child" ON "nc_rel_rhdd8rbq2q8sd" ("child_id");
CREATE INDEX "idx_rz5ov43x5w9ev_child" ON "nc_rel_rz5ov43x5w9ev" ("child_id");
CREATE INDEX "idx_r1vsq3l30xc5r_child" ON "nc_rel_r1vsq3l30xc5r" ("child_id");
CREATE INDEX "idx_rd8b7p24tq7b0_child" ON "nc_rel_rd8b7p24tq7b0" ("child_id");
CREATE INDEX "idx_rflj3didtfjry_child" ON "nc_rel_rflj3didtfjry" ("child_id");
PRAGMA writable_schema=OFF;
COMMIT;
