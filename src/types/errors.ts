export type BookError =
  | { code: "BOOK_NOT_FOUND"; message: string; bookId: string }
  | { code: "FILE_NOT_FOUND"; message: string; path: string }
  | { code: "DB_CONNECTION_FAILED"; message: string }
  | { code: "DB_QUERY_FAILED"; message: string }
  | { code: "UNKNOWN"; message: string };

export const BookError = {
  from(
    code: BookError["code"],
    data: { message: string; path?: string; bookId?: string },
  ): BookError {
    switch (code) {
      case "BOOK_NOT_FOUND":
        return { code, message: data.message, bookId: data.bookId! };
      case "FILE_NOT_FOUND":
        return { code, message: data.message, path: data.path! };
      default:
        return { code, message: data.message };
    }
  },
};

const ERROR_CODES = [
  "BOOK_NOT_FOUND",
  "FILE_NOT_FOUND",
  "DB_CONNECTION_FAILED",
  "DB_QUERY_FAILED",
  "UNKNOWN",
] as const;

export function isBookError(e: unknown): e is BookError {
  if (typeof e !== "object" || e === null) return false;
  const code = (e as { code?: unknown }).code;
  return (
    typeof code === "string" &&
    (ERROR_CODES as readonly string[]).includes(code)
  );
}

export function normalizeBookError(e: unknown): BookError {
  if (isBookError(e)) return e;
  return BookError.from("UNKNOWN", { message: String(e) });
}

export function bookErrorMessage(e: BookError | null): string {
  if (!e) return "";
  switch (e.code) {
    case "BOOK_NOT_FOUND":
      return `Book not found: ${e.bookId}`;
    case "FILE_NOT_FOUND":
      return `File not found: ${e.path}`;
    case "DB_CONNECTION_FAILED":
      return "Cannot connect to database";
    case "DB_QUERY_FAILED":
      return `Database error: ${e.message}`;
    case "UNKNOWN":
      return e.message;
  }
}
