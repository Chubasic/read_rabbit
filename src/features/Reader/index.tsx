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
import BookErrorView from "./components/BookErrorView.tsx";
import LanguageSelector, {
  type LanguageOption,
} from "./components/LanguageSelector.tsx";
import { BookProvider } from "./context/BookContext.tsx";
import { fetchBookById, patchBook } from "./api/index.ts";
import type { Book } from "../../types/index.ts";
import { BookError, normalizeBookError } from "../../types/errors.ts";

const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English" },
  { code: "uk", label: "Ukrainian" },
  { code: "fr", label: "French" },
  { code: "ru", label: "Russian" },
  { code: "es", label: "Spanish" },
];

async function loadBookFile(book: Book): Promise<File> {
  try {
    const bytes = await readFile(book.path);
    return new File([bytes], book.title, {
      lastModified: Date.now(),
      type: "pdf",
    });
  } catch (e) {
    throw BookError.from("FILE_NOT_FOUND", {
      path: book.path,
      message: `Failed to open file at path: ${book.path} with error: ${e}`,
    });
  }
}

const Reader: FunctionComponent<RoutePropsForPath<"/:bookId">> = (
  props: RoutePropsForPath<"/:bookId">,
) => {
  const { bookId } = props;
  const { route } = useLocation();
  const [book, setBook] = useState<Book | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<BookError | null>(null);
  const [formatError, setFormatError] = useState<string | undefined>(
    undefined,
  );
  const [retryNonce, setRetryNonce] = useState(0);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setBook(null);
    setFile(null);
    setError(null);

    async function openBook() {
      try {
        if (cancelled) return;
        const fetched = await fetchBookById(bookId);
        const loaded = await loadBookFile(fetched);
        setBook(fetched);
        setFile(loaded);
      } catch (e) {
        if (!cancelled) setError(normalizeBookError(e));
      }
    }
    openBook();

    return () => {
      cancelled = true;
    };
  }, [bookId, retryNonce]);

  const handleLanguageSelect = useCallback(
    async (code: string) => {
      if (!book) return;
      try {
        await patchBook({ id: book.id, language: code });
        setBook({ ...book, language: code });
        setShowLanguageSelector(false);
      } catch (e) {
        setError(normalizeBookError(e));
      }
    },
    [book],
  );

  const readerStrategy = useCallback(function (fileData: File) {
    if (!(fileData instanceof File)) {
      setFormatError("File data must be a File instance");
      return;
    }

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
  }, []);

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

        {formatError && <p>{formatError}</p>}

        {book && (
          <Button
            type="button"
            className="m-2 rounded-full"
            onClick={() => setShowLanguageSelector(true)}
          >
            <span>{book.language.toUpperCase()}</span>
          </Button>
        )}

        <Button
          type="button"
          className="m-2 rounded-full"
          onClick={() => {}}
        >
          <Icon1 />
        </Button>

        <Button type="button" className="m-2 rounded-full">
          {/** biome-ignore lint/a11y/noSvgWithoutTitle: Well I dont want to deal with it rn */}
          <Icon2 />
        </Button>
      </Toolbar>
      <BookErrorView
        error={error}
        bookId={bookId}
        onRetry={() => setRetryNonce((n) => n + 1)}
      />
      {!book && !error && <p>Loading…</p>}
      {book && file && (
        <BookProvider bookId={book.id} initialPage={book.lastPage}>
          <ReaderControls>{readerStrategy(file)}</ReaderControls>
        </BookProvider>
      )}
      {showLanguageSelector && book && (
        <LanguageSelector
          currentLanguage={book.language}
          languages={LANGUAGES}
          onSelect={handleLanguageSelect}
          onClose={() => setShowLanguageSelector(false)}
        />
      )}
    </div>
  );
};

export default Reader;
