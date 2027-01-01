import { ComponentChildren, createContext } from "preact";
import { useContext, useState, useCallback, useEffect, useRef } from "preact/hooks";
import { saveLastPage } from "../api/index.ts";
import useDebounce from "../../../hooks/useDebounce.ts";

type BookContextType = {
  currentPage: number;
  totalPages: number;
  prevPage: () => void;
  nextPage: () => void;
  goToPage: (page: number) => void;
  setTotalPages: (pages: number) => void;
};

const BookContext = createContext<BookContextType | null>(null);

export function BookProvider({ bookId, initialPage = 1, children }: { bookId: string; initialPage?: number; children: ComponentChildren }) {
  const [currentPage, setPage] = useState(initialPage);
  const [totalPages, setPages] = useState(1);
  const debouncedLastPage = useDebounce(currentPage, 10000);

  const setTotalPages = useCallback((pages: number) => {
    setPages(pages);
  }, []);

  const prevPage = useCallback(() => {
    setPage(page => Math.max(1, page - 1));
  }, []);

  const nextPage = useCallback(() => {
    setPage(page => Math.min(totalPages, page + 1));
  }, [totalPages]);

  const goToPage = useCallback((page: number) => {
    setPage(Math.min(Math.max(1, page), totalPages));
  }, [totalPages]);

  useEffect(() => {
    saveLastPage(bookId, debouncedLastPage);
  }, [debouncedLastPage, bookId]);

  // Flush the latest page when the reader is left (exit button, back
  // navigation) — the debounced save alone would lose pages turned in the
  // last debounce interval.
  const currentPageRef = useRef(currentPage);
  currentPageRef.current = currentPage;

  useEffect(() => {
    return () => {
      if (bookId && currentPageRef.current) {
        saveLastPage(bookId, currentPageRef.current);
      }
    };
  }, [bookId]);

  return (
    <BookContext.Provider value={{ currentPage, totalPages, prevPage, nextPage, goToPage, setTotalPages }}>
      {children}
    </BookContext.Provider>
  );
}

export function useBookContext() {
  const context = useContext(BookContext);
  if (!context) throw new Error("useBookContext must be used within BookProvider");
  return context;
}
