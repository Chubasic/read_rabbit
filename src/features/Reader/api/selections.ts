import { invoke } from "@tauri-apps/api/core";
import { normalizeBookError } from "../../../types/errors.ts";
import type { Selection, StoredSelection } from "../../../types/index.ts";

/** Shape of a stored selection row as returned by the backend.
 * `page` is flat on the wire; the domain type nests it in locationHint. */
type SelectionRow = {
  id: string;
  bookId: string;
  text: string;
  sentence: string;
  page: number;
  createdAt: string;
};

function rowToStoredSelection(row: SelectionRow): StoredSelection {
  return {
    id: row.id,
    bookId: row.bookId,
    text: row.text,
    sentence: row.sentence,
    locationHint: { page: row.page },
    createdAt: row.createdAt,
  };
}

export async function saveSelection(
  bookId: string,
  selection: Selection,
): Promise<string> {
  try {
    return await invoke<string>("save_selection", {
      presave_selection: {
        book_id: bookId,
        text: selection.text,
        sentence: selection.sentence,
        page: selection.locationHint.page,
      },
    });
  } catch (e) {
    throw normalizeBookError(e);
  }
}

export async function fetchSelections(
  bookId: string,
): Promise<StoredSelection[]> {
  try {
    const rows = await invoke<SelectionRow[]>("fetch_selections", {
      book_id: bookId,
    });
    return rows.map(rowToStoredSelection);
  } catch (e) {
    throw normalizeBookError(e);
  }
}
