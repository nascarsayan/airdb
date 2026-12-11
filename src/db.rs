use std::sync::{Mutex, MutexGuard};

use chrono::{SecondsFormat, Utc};
use rusqlite::{Connection, OptionalExtension, params};

use crate::error::{AppError, Result};

pub struct Database {
    connection: Mutex<Connection>,
}

impl Database {
    pub fn open(path: &str) -> Result<(Self, String)> {
        let connection = Connection::open(path)?;
        connection.busy_timeout(std::time::Duration::from_secs(5))?;
        connection.execute_batch(
            "PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL;",
        )?;
        connection.execute_batch(include_str!("../migrations/001_init.sql"))?;
        let _ = connection.execute("ALTER TABLE nc_columns_v2 ADD COLUMN col_options TEXT", []);
        let database = Self {
            connection: Mutex::new(connection),
        };
        let secret = match std::env::var("AIRDB_JWT_SECRET").or_else(|_| std::env::var("NC_JWT_SECRET")) {
            Ok(value) if !value.is_empty() => value,
            _ => database.setting_or_create("jwt_secret", || random_hex(32))?,
        };
        database.ensure_default_workspace()?;
        Ok((database, secret))
    }

    pub fn open_in_memory_with_sql(seed_sql: &str) -> Result<(Self, String)> {
        let connection = Connection::open_in_memory()?;
        connection.execute_batch("PRAGMA foreign_keys = OFF;")?;
        if !seed_sql.trim().is_empty() {
            connection.execute_batch(seed_sql)?;
        }
        connection.execute_batch(include_str!("../migrations/001_init.sql"))?;
        let _ = connection.execute("ALTER TABLE nc_columns_v2 ADD COLUMN col_options TEXT", []);
        connection.execute_batch("PRAGMA foreign_keys = ON;")?;
        let database = Self {
            connection: Mutex::new(connection),
        };
        let secret = database.setting_or_create("jwt_secret", || random_hex(32))?;
        database.ensure_default_workspace()?;
        Ok((database, secret))
    }

    pub fn connection(&self) -> Result<MutexGuard<'_, Connection>> {
        self.connection
            .lock()
            .map_err(|_| AppError::internal("database lock was poisoned"))
    }

    pub fn setting_or_create(
        &self,
        key: &str,
        generate: impl FnOnce() -> String,
    ) -> Result<String> {
        let connection = self.connection()?;
        if let Some(value) = connection
            .query_row("SELECT value FROM nc_store WHERE key = ?1", [key], |row| {
                row.get::<_, String>(0)
            })
            .optional()?
        {
            return Ok(value);
        }
        let value = generate();
        connection.execute(
            "INSERT INTO nc_store (key, value) VALUES (?1, ?2)",
            params![key, value],
        )?;
        Ok(value)
    }

    pub fn setting(&self, key: &str) -> Result<Option<String>> {
        let connection = self.connection()?;
        Ok(connection
            .query_row("SELECT value FROM nc_store WHERE key = ?1", [key], |row| {
                row.get(0)
            })
            .optional()?)
    }

    pub fn has_users(&self) -> Result<bool> {
        let connection = self.connection()?;
        Ok(
            connection.query_row("SELECT EXISTS(SELECT 1 FROM nc_users_v2)", [], |row| {
                row.get::<_, i64>(0)
            })? != 0,
        )
    }

    pub fn default_workspace_id(&self) -> Result<String> {
        self.setting("default_workspace_id")?
            .ok_or_else(|| AppError::internal("default workspace is missing"))
    }

    fn ensure_default_workspace(&self) -> Result<()> {
        self.setting_or_create("default_workspace_id", || id("w", 7))?;
        let workspace_id = self.default_workspace_id()?;
        let connection = self.connection()?;
        connection.execute(
            "INSERT OR IGNORE INTO workspace (id, title, meta, created_at, updated_at) VALUES (?1, 'Default Workspace', '{}', ?2, ?2)",
            params![workspace_id, now()],
        )?;
        Ok(())
    }
}

pub fn now() -> String {
    Utc::now()
        .to_rfc3339_opts(SecondsFormat::Millis, true)
        .replace('T', " ")
        .replace('Z', "+00:00")
}

pub fn random_hex(bytes: usize) -> String {
    let mut buffer = vec![0u8; bytes];
    getrandom::fill(&mut buffer).expect("operating system randomness is unavailable");
    hex::encode(buffer)
}

pub fn id(prefix: &str, length: usize) -> String {
    format!(
        "{prefix}{}",
        nanoid::nanoid!(
            length,
            &[
                '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f',
                'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v',
                'w', 'x', 'y', 'z'
            ]
        )
    )
}
