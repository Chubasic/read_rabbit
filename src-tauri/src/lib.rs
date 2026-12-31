mod books;
mod db;
mod migrations;
mod selections;

use std::sync::Mutex;
use tauri::{Builder, Manager};

#[derive(Default)]
pub struct AppState {}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let migrations = vec![
        migrations::ADD_BOOK_TABLE,
        migrations::ADD_USER_CONFIG_TABLE,
        migrations::ALTER_BOOKS_TABLE,
        migrations::REMOVE_CONTENT_ID_ADD_LAST_PAGE_DEFAULT,
        migrations::ADD_SELECTIONS_TABLE,
    ];
    Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_sql::Builder::new()
                .add_migrations(&format!("sqlite:{}", db::DB_NAME), migrations)
                .build(),
        )
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            books::save_book,
            books::set_last_page,
            books::patch_book,
            books::fetch_book_by_id,
            books::fetch_books,
            selections::save_selection,
            selections::fetch_selections
        ])
        .setup(|app| {
            app.manage(Mutex::new(AppState::default()));
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
