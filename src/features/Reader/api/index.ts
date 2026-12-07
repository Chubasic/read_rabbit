import { invoke } from "@tauri-apps/api/core";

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
  return await invoke("fetch_book_by_id", { book_id: bookId });
}

export async function saveLastPage(bookId: string, lastPage: number) {
  await invoke('set_last_page', {
    patch: {
      id: bookId,
      last_page: lastPage,
    }
  });
}
