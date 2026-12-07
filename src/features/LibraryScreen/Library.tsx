import { invoke } from "@tauri-apps/api/core";
import useData from "../../utility/useData";
import type { Book as LibBook } from "./types";
import Book from "./components/Book";
import { useCallback } from "preact/hooks";


const fetchLibrary = invoke("fetch_books");

export default function Library() {

  const library = useData(fetchLibrary)


  // const calculateBookProgress = useCallback((totalPages: number, currPage: number) => (currPage / totalPages) * 100, [])
  // TODO:
  // - Add field total pages, and add total pages extraction.
  // - Add image extraction. Strategy for PDF is to take a first page screenshot
  return <ul>
    {library.map((book: LibBook) => (
      <li key={book.id}>
        <Book image="None" title={book.title} id={book.id} path={book.path} />
      </li>
    ))
    }
  </ul >

}
