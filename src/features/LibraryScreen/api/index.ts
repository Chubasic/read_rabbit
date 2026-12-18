import { invoke } from "@tauri-apps/api/core";
import { normalizeBookError } from "../../../types/errors.ts";

export enum Languages {
  English = "English",
}

export async function saveBook(book: {
  path: string;
  title: string;
  language: Languages;
}): Promise<string> {
  try {
    return await invoke("save_book", {
      presave_book: {
        path: book.path,
        title: book.title,
        language: book.language,
      },
    });
  } catch (e) {
    throw normalizeBookError(e);
  }
}
