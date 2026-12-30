use crate::db::{db_connect, ConnectionFn};
use blake3::Hash;
use chrono::{DateTime, Local, Utc};
use serde::Deserialize;
use sqlx::Connection;
use tauri::{AppHandle, Manager};
use tokio::fs;

type BookId = String;

#[derive(Debug, serde::Serialize)]
#[serde(tag = "code")]
pub enum BookError {
    #[serde(rename = "BOOK_NOT_FOUND")]
    BookNotFound {
        message: String,
        #[serde(rename = "bookId")]
        book_id: String,
    },
    #[serde(rename = "FILE_NOT_FOUND")]
    FileNotFound { message: String, path: String },
    #[serde(rename = "DB_CONNECTION_FAILED")]
    DbConnectionFailed { message: String },
    #[serde(rename = "DB_QUERY_FAILED")]
    DbQueryFailed { message: String },
    #[serde(rename = "UNKNOWN")]
    Unknown { message: String },
}

#[derive(Deserialize)]
#[serde(rename_all = "PascalCase")]
enum Languages {
    English,
    Ukrainian,
    French,
    Russian,
    Spanish,
}

#[derive(Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct BookPreSave {
    title: String,
    path: String,
    language: Languages,
}

#[derive(Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct BookLastPageUpdate {
    id: BookId,
    last_page: u32,
}

#[derive(serde::Serialize, sqlx::FromRow, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct Book {
    id: BookId,
    title: String,
    path: String,
    language: String,
    last_page: u32,
    last_opened: DateTime<Utc>,
    date_added: DateTime<Utc>,
}

#[derive(Deserialize)]
#[serde(rename_all = "snake_case")]
pub struct BookPatch {
    pub id: BookId,
    pub title: Option<String>,
    pub path: Option<String>,
    pub language: Option<String>,
    pub last_page: Option<u32>,
    pub last_opened: Option<DateTime<Utc>>,
    pub date_added: Option<DateTime<Utc>>,
}

#[tauri::command(rename_all = "snake_case")]
pub async fn set_last_page(patch: BookLastPageUpdate, app: AppHandle) -> Result<(), BookError> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| BookError::Unknown {
            message: format!("Failed to get app data dir: {}", e),
        })?;
    let connection = db_connect(dir);
    let book_patch = BookPatch {
        id: patch.id,
        last_page: Some(patch.last_page),
        last_opened: Some(Local::now().with_timezone(&Utc)),
        title: None,
        date_added: None,
        path: None,
        language: None,
    };
    update_book(book_patch, connection).await?;
    Ok(())
}

#[tauri::command(rename_all = "snake_case")]
pub async fn patch_book(patch: BookPatch, app: AppHandle) -> Result<(), BookError> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| BookError::Unknown {
            message: format!("Failed to get app data dir: {}", e),
        })?;
    let connection = db_connect(dir);
    update_book(patch, connection).await
}

fn hash_contents(book_bytes: &[u8]) -> Hash {
    return blake3::Hasher::new().update(book_bytes).finalize();
}

#[tauri::command(rename_all = "snake_case")]
pub async fn fetch_book_by_id(book_id: BookId, app: AppHandle) -> Result<Book, BookError> {
    let dir = app.path().app_config_dir().map_err(|e| BookError::Unknown {
        message: format!("Failed to get app config dir: {}", e),
    })?;
    let connection = db_connect(dir);
    get_a_book(&book_id, connection).await
}

#[tauri::command(rename_all = "snake_case")]
pub async fn fetch_books(app: AppHandle) -> Result<Vec<Book>, BookError> {
    let dir = app.path().app_config_dir().map_err(|e| BookError::Unknown {
        message: format!("Failed to get app config dir: {}", e),
    })?;
    println!("{:#?}", &dir.clone().into_string());
    let connection = db_connect(dir);
    get_books(connection).await
}

#[tauri::command(rename_all = "snake_case")]
pub async fn save_book(presave_book: BookPreSave, app: AppHandle) -> Result<BookId, BookError> {
    let dir = app.path().app_config_dir().map_err(|e| BookError::Unknown {
        message: format!("Failed to get app config dir: {}", e),
    })?;
    let bytes = open_book(&presave_book.path)
        .await
        .map_err(|e| {
            if e.kind() == std::io::ErrorKind::NotFound {
                BookError::FileNotFound {
                    message: format!("Book file not found at path: {}", presave_book.path),
                    path: presave_book.path.clone(),
                }
            } else {
                BookError::Unknown {
                    message: format!("Failed to read book file: {}", e),
                }
            }
        })?;
    let hash = hash_contents(&bytes);
    let book_id = hash.to_string();
    let book = BookPatch {
        id: book_id.clone(),
        title: Some(presave_book.title),
        language: match presave_book.language {
            Languages::English => Some(String::from("en")),
            Languages::Ukrainian => Some(String::from("uk")),
            Languages::French => Some(String::from("fr")),
            Languages::Russian => Some(String::from("ru")),
            Languages::Spanish => Some(String::from("es")),
        },
        path: Some(presave_book.path),
        last_page: Some(1),
        last_opened: Some(Local::now().with_timezone(&Utc)),
        date_added: Some(Local::now().with_timezone(&Utc)),
    };
    let connection = db_connect(dir);
    upsert_book(book, connection).await?;
    Ok(book_id)
}

async fn open_book(path: &str) -> Result<Vec<u8>, std::io::Error> {
    return fs::read(path).await;
}

async fn update_book(book: BookPatch, connection: ConnectionFn) -> Result<(), BookError> {
    let mut conn = connection().await.map_err(|e| BookError::DbConnectionFailed {
        message: format!("Failed to connect to database: {}", e),
    })?;
    let mut trx = conn.begin().await.map_err(|e| BookError::DbQueryFailed {
        message: format!("Failed to begin transaction: {}", e),
    })?;
    let result = sqlx::query(
        r#"
        UPDATE books SET
                  title = COALESCE(?, title),
                  path = COALESCE(?, path),
                  language = COALESCE(?, language),
                  last_opened = COALESCE(?, last_opened),
                  date_added = COALESCE(?, date_added),
                  last_page = COALESCE(?, last_page)
                  WHERE id = ?
              "#,
    )
    .bind(&book.title)
    .bind(&book.path)
    .bind(&book.language)
    .bind(&book.last_opened)
    .bind(&book.date_added)
    .bind(&book.last_page)
    .bind(&book.id)
    .execute(&mut *trx)
    .await;
    match result {
        Ok(_) => {
            trx.commit().await.map_err(|e| BookError::DbQueryFailed {
                message: format!("Failed to commit transaction: {}", e),
            })?;
            println!("Updated book (id: {})", &book.id);
            Ok(())
        }
        Err(e) => Err(BookError::DbQueryFailed {
            message: format!("Failed to update book: {}", e),
        }),
    }
}

async fn upsert_book(book: BookPatch, connection: ConnectionFn) -> Result<(), BookError> {
    let mut conn = connection().await.map_err(|e| BookError::DbConnectionFailed {
        message: format!("Failed to connect to database: {}", e),
    })?;
    let mut trx = conn.begin().await.map_err(|e| BookError::DbQueryFailed {
        message: format!("Failed to begin transaction: {}", e),
    })?;
    let result = sqlx::query(
        r#"
              INSERT INTO books
                  (id, title, path, language, last_opened, date_added, last_page)
                  VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
                  ON CONFLICT(id) DO UPDATE SET
                      title = excluded.title,
                      path = excluded.path,
                      language = excluded.language,
                      last_opened = excluded.last_opened,
                      date_added = excluded.date_added,
                      last_page = excluded.last_page
                  "#,
    )
    .bind(&book.id)
    .bind(&book.title)
    .bind(&book.path)
    .bind(&book.language)
    .bind(&book.last_opened)
    .bind(&book.date_added)
    .bind(book.last_page)
    .execute(&mut *trx)
    .await;
    match result {
        Ok(_) => {
            trx.commit().await.map_err(|e| BookError::DbQueryFailed {
                message: format!("Failed to commit transaction: {}", e),
            })?;
            println!("Saved book (id: {})", &book.id);
            Ok(())
        }
        Err(e) => Err(BookError::DbQueryFailed {
            message: format!("Failed to write book to DB: {}", e),
        }),
    }
}

async fn get_a_book(book_id: &str, connection: ConnectionFn) -> Result<Book, BookError> {
    let query = sqlx::query_as::<_, Book>(
        r#"
            SELECT * FROM books WHERE id = ?
        "#,
    )
    .bind(&book_id);
    match connection().await {
        Ok(mut conn) => {
            match query.fetch_optional(&mut conn).await {
                Ok(Some(book)) => Ok(book),
                Ok(None) => Err(BookError::BookNotFound {
                    message: format!("Book with id '{}' not found", book_id),
                    book_id: book_id.to_string(),
                }),
                Err(e) => Err(BookError::DbQueryFailed {
                    message: format!("Database query failed: {}", e),
                }),
            }
        }
        Err(e) => Err(BookError::DbConnectionFailed {
            message: format!("Failed to connect to database: {}", e),
        }),
    }
}

async fn get_books(connection: ConnectionFn) -> Result<Vec<Book>, BookError> {
    let query = sqlx::query_as::<_, Book>(
        r#"
        SELECT id, title, path, language, last_page, last_opened, date_added FROM books ORDER BY last_opened DESC
        "#,
    );
    match connection().await {
        Ok(mut conn) => {
            match query.fetch_all(&mut conn).await {
                Ok(books) => Ok(books),
                Err(e) => Err(BookError::DbQueryFailed {
                    message: format!("Database query failed: {}", e),
                }),
            }
        }
        Err(e) => Err(BookError::DbConnectionFailed {
            message: format!("Failed to connect to database: {}", e),
        }),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::env;
    use std::fs::write;

    // Successful read – returns the exact bytes we wrote.
    #[tokio::test]
    async fn test_open_book_success() {
        // Create a temporary file with known contents
        let tmp_dir = env::temp_dir();
        let file_path = tmp_dir.join("open_book_test_success.txt");
        write(&file_path, b"Hello, world!").expect("Failed to write test file");

        let path_str = file_path.to_string_lossy().to_string();
        let result = open_book(&path_str).await;

        assert!(result.is_ok());
        let bytes = result.unwrap();
        assert_eq!(bytes, b"Hello, world!");
    }

    // Path that does not exist – should propagate an error.
    #[tokio::test]
    async fn test_open_book_not_found() {
        let path = "/nonexistent/path/does_not_exist.txt".to_string();
        let result = open_book(&path).await;
        assert!(result.is_err());
    }
}
