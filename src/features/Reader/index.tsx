import type { FunctionComponent } from "preact";
import { RoutePropsForPath, useLocation } from "preact-iso";
import { useCallback, useEffect, useState } from "preact/hooks";
import { readFile } from "@tauri-apps/plugin-fs";
import Toolbar from "../../components/Toolbar.tsx";
import Button from "../../components/Button.tsx";
import Icon1 from "../../components/icons/Icon1.tsx";
import Icon2 from "../../components/icons/Icon2.tsx";
import ExitIcon from "../../components/icons/ExitIcon.tsx";
import PDFReader from "./components/PDFReader.tsx";
import ReaderControls from "./components/ReaderControls.tsx";
import { BookProvider } from "./context/BookContext.tsx";
import { fetchBookById, type Book } from "./api/index.ts";

async function loadBookFile(book: Book): Promise<File> {
  const bytes = await readFile(book.path);
  return new File([bytes], book.title, { lastModified: Date.now(), type: "pdf" });
}

const Reader: FunctionComponent<RoutePropsForPath<'/:bookId'>> = (props: RoutePropsForPath<'/:bookId'>) => {
  const { bookId } = props;
  const { route } = useLocation();
  const [book, setBook] = useState<Book | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [openError, setOpenError] = useState<string | undefined>(undefined);
  const [formatError, setFormatError] = useState<string | undefined>(
    undefined,
  );

  useEffect(() => {
    let cancelled = false;
    setBook(null);
    setFile(null);
    setOpenError(undefined);

    async function openBook() {
      try {
        const fetched = await fetchBookById(bookId);
        if (cancelled) return;
        const loaded = await loadBookFile(fetched);
        if (cancelled) return;
        setBook(fetched);
        setFile(loaded);
      } catch (e) {
        if (!cancelled) setOpenError(`Failed to open the book: ${e}`);
      }
    }
    openBook();

    return () => {
      cancelled = true;
    };
  }, [bookId]);

  const readerStrategy = useCallback(function (fileData: File) {
    if (!(fileData instanceof File)) { setFormatError("File data must be a File instance"); return; }

    const extension = fileData.type;
    switch (extension) {
      case "pdf": {
        return <PDFReader file={fileData} />;
      }
      case "fb2":
        setFormatError("Handling FB2 file has not been implemented");
        return null;
      case "epub":
        setFormatError("Handling EPUB file has not been implemented");
        return null;
      default:
        setFormatError(`Unsupported file format: ${extension}`);
    }
  }, [])

  return (
    <div class="flex flex-col w-full h-[calc(100vh-10vh)] overflow-hidden">
      <Toolbar>
        <Button
          type="button"
          className="m-2 rounded-full"
          onClick={() => route("/")}
        >
          <ExitIcon />
        </Button>
        <p>{openError ?? formatError}</p>
        <Button
          type="button"
          className="m-2 rounded-full"
          onClick={() => {
          }}
        >
          <Icon1 />
        </Button>

        <Button type="button" className="m-2 rounded-full">
          {/** biome-ignore lint/a11y/noSvgWithoutTitle: Well I dont want to deal with it rn */}
          <Icon2 />
        </Button>
      </Toolbar>
      {!book && !openError && <p>Loading…</p>}
      {book && file && (
        <BookProvider bookId={book.id} initialPage={book.lastPage}>
          <ReaderControls>
            {readerStrategy(file)}
          </ReaderControls>
        </BookProvider>
      )}
    </div>
  );
};

export default Reader;
