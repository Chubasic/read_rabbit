import { invoke } from "@tauri-apps/api/core";
import {
  normalizeBookError,
} from "../../../types/errors.ts";

export type Book = {
  id: string;
  title: string;
  path: string;
  language: string;
  lastPage: number;
  lastOpened: string;
  dateAdded: string;
};

export async function fetchBookById(bookId: string): Promise<Book> {
  try {
    return await invoke("fetch_book_by_id", { book_id: bookId });
  } catch (e) {
    console.log(e)
    throw normalizeBookError(e);
  }
}

export async function saveLastPage(
  bookId: string,
  lastPage: number,
): Promise<void> {
  try {
    await invoke("set_last_page", {
      patch: {
        id: bookId,
        last_page: lastPage,
      },
    });
  } catch (e) {
    throw normalizeBookError(e);
  }
}

export async function patchBook(patch: {
  id: string;
  title?: string;
  path?: string;
  language?: string;
  last_page?: number;
  last_opened?: string;
  date_added?: string;
}): Promise<void> {
  try {
    await invoke("patch_book", { patch });
  } catch (e) {
    throw normalizeBookError(e);
  }
}
