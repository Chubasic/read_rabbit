import { invoke } from "@tauri-apps/api/core";
import { useLocation } from "preact-iso";
import { useCallback, useState } from "preact/hooks";
import useData from "../../utility/useData.ts";
import Toolbar from "../../components/Toolbar.tsx";
import { FileUploadInput } from "../../components/FileUploadInput.tsx";
import PlusIcon from "../../components/icons/PlusIcon.tsx";
import z from "zod";
import { validateFile } from "../../utility/validateFile.ts";
import { textFileSchema } from "./validation.ts";
import { saveBook, Languages } from "./api/index.ts";
import type { Book as LibBook } from "../../types/index.ts";
import Book from "./components/Book/index.tsx";
import GridList from "../../components/GridList.tsx";
import { bookErrorMessage, normalizeBookError, type BookError } from "../../types/errors.ts";


const fetchLibrary = invoke("fetch_books");

export default function Library() {

  const library = useData(fetchLibrary)
  const { route } = useLocation();
  const [fileOpenError, setFileOpenError] = useState<string | undefined>(
    undefined,
  );
  const [bookError, setBookError] = useState<BookError | null>(null);

  const onFilesSelected = useCallback(
    async (filesMap: Map<string, File> | null) => {
      if (!filesMap) return;
      // Take the first file in the map
      const [path, file] = filesMap.entries().next().value || []

      if (!file || !path) return;
      const result = validateFile(file, textFileSchema);
      if (result.error) {
        setFileOpenError(z.treeifyError(result.error).errors[0]);
        return;
      }
      setFileOpenError(undefined);
      setBookError(null);
      try {
        const bookId = await saveBook({
          path,
          title: file.name,
          language: Languages.English,
        });
        route(`/read/${bookId}`);
      } catch (e) {
        setBookError(normalizeBookError(e));
      }
    },
    [route],
  );

  // const calculateBookProgress = useCallback((totalPages: number, currPage: number) => (currPage / totalPages) * 100, [])
  // TODO:
  // - Add field total pages, and add total pages extraction.
  // - Add image extraction. Strategy for PDF is to take a first page screenshot
  return <div className="w-full">
    <Toolbar>
      <FileUploadInput onFilesChange={onFilesSelected}>
        <PlusIcon />
      </FileUploadInput>
      <p>{fileOpenError}</p>
      {bookError && <p>{bookErrorMessage(bookError)}</p>}
    </Toolbar>
    <GridList>
      {library.map((book: LibBook) => (
        <Book key={book.id} image={undefined} title={book.title} id={book.id} path={book.path} />
      ))

      }
    </GridList>
  </div >

}
