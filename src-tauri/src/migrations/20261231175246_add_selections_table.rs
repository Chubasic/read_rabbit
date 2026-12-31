use tauri_plugin_sql::{Migration, MigrationKind};

pub const ADD_SELECTIONS_TABLE: Migration = Migration {
    version: 5,
    description: "add_selections_table",
    sql: "CREATE TABLE IF NOT EXISTS selections (\n    id BLOB PRIMARY KEY DEFAULT (randomblob(16)),\n    book_id BLOB NOT NULL,\n    text TEXT NOT NULL CHECK (length(trim(text)) > 0),\n    sentence TEXT NOT NULL,\n    page INTEGER NOT NULL CHECK (page >= 1),\n    created_at TIMESTAMP NOT NULL,\n    FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE\n);",
    kind: MigrationKind::Up,
};

pub const ADD_SELECTIONS_TABLE_DOWN: Migration = Migration {
    version: 5,
    description: "add_selections_table",
    sql: "DROP TABLE IF EXISTS selections;",
    kind: MigrationKind::Down,
};
