use crate::books::BookError;
use crate::db::{db_connect, ConnectionFn};
use chrono::{DateTime, Local, Utc};
use serde::Deserialize;
use sqlx::Connection;
use tauri::{AppHandle, Manager};

type BookId = String;
type SelectionId = String;

#[derive(Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct SelectionPreSave {
    book_id: BookId,
    text: String,
    sentence: String,
    page: u32,
}

#[derive(serde::Serialize, sqlx::FromRow, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct Selection {
    id: SelectionId,
    book_id: BookId,
    text: String,
    sentence: String,
    page: u32,
    created_at: DateTime<Utc>,
}

#[tauri::command(rename_all = "snake_case")]
pub async fn save_selection(
    presave_selection: SelectionPreSave,
    app: AppHandle,
) -> Result<SelectionId, BookError> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| BookError::Unknown {
            message: format!("Failed to get app data dir: {}", e),
        })?;
    let connection = db_connect(dir);
    insert_selection(&presave_selection, connection).await
}

#[tauri::command(rename_all = "snake_case")]
pub async fn fetch_selections(
    book_id: BookId,
    app: AppHandle,
) -> Result<Vec<Selection>, BookError> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| BookError::Unknown {
            message: format!("Failed to get app data dir: {}", e),
        })?;
    let connection = db_connect(dir);
    get_selections(&book_id, connection).await
}

async fn insert_selection(
    selection: &SelectionPreSave,
    connection: ConnectionFn,
) -> Result<SelectionId, BookError> {
    let mut conn = connection().await.map_err(|e| BookError::DbConnectionFailed {
        message: format!("Failed to connect to database: {}", e),
    })?;
    let mut trx = conn.begin().await.map_err(|e| BookError::DbQueryFailed {
        message: format!("Failed to begin transaction: {}", e),
    })?;
    let created_at = Local::now().with_timezone(&Utc);
    let result = sqlx::query_scalar::<_, String>(
        r#"
        INSERT INTO selections (id, book_id, text, sentence, page, created_at)
        VALUES (randomblob(16), ?1, ?2, ?3, ?4, ?5)
        RETURNING hex(id)
        "#,
    )
    .bind(&selection.book_id)
    .bind(&selection.text)
    .bind(&selection.sentence)
    .bind(selection.page)
    .bind(created_at)
    .fetch_one(&mut *trx)
    .await;
    match result {
        Ok(id) => {
            trx.commit().await.map_err(|e| BookError::DbQueryFailed {
                message: format!("Failed to commit transaction: {}", e),
            })?;
            println!("Saved selection (id: {})", &id);
            Ok(id)
        }
        Err(e) => Err(BookError::DbQueryFailed {
            message: format!("Failed to save selection to DB: {}", e),
        }),
    }
}

async fn get_selections(
    book_id: &str,
    connection: ConnectionFn,
) -> Result<Vec<Selection>, BookError> {
    let query = sqlx::query_as::<_, Selection>(
        r#"
        SELECT hex(id) AS id, book_id, text, sentence, page, created_at
        FROM selections
        WHERE book_id = ?
        ORDER BY created_at DESC
        "#,
    )
    .bind(book_id);
    match connection().await {
        Ok(mut conn) => match query.fetch_all(&mut conn).await {
            Ok(selections) => Ok(selections),
            Err(e) => Err(BookError::DbQueryFailed {
                message: format!("Database query failed: {}", e),
            }),
        },
        Err(e) => Err(BookError::DbConnectionFailed {
            message: format!("Failed to connect to database: {}", e),
        }),
    }
}
