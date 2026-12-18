import { useLocation } from "preact-iso";
import Button from "../../../components/Button.tsx";
import FileNotFoundRecovery from "./FileNotFoundRecovery.tsx";
import type { BookError } from "../../../types/errors.ts";

type Props = {
  error: BookError | null;
  bookId: string;
  onRetry: () => void;
};

export default function BookErrorView(
  { error, bookId, onRetry }: Props,
) {
  const { route } = useLocation();

  if (!error) return null;

  const backToLibrary = (
    <Button onClick={() => route("/")}>Back to Library</Button>
  );

  switch (error.code) {
    case "BOOK_NOT_FOUND":
      return (
        <div class="flex flex-col items-center gap-4 p-8">
          <p class="text-lg font-bold">Book not found</p>
          <p class="text-sm opacity-70">ID: {error.bookId}</p>
          {backToLibrary}
        </div>
      );
    case "FILE_NOT_FOUND":
      return (
        <FileNotFoundRecovery
          bookId={bookId}
          missingPath={error.path}
          onRecovered={onRetry}
          onCancel={() => route("/")}
        />
      );
    case "DB_CONNECTION_FAILED":
      return (
        <div class="flex flex-col items-center gap-4 p-8">
          <p class="text-lg font-bold">Database connection failed</p>
          <p class="text-sm opacity-70">{error.message}</p>
          {backToLibrary}
        </div>
      );
    case "DB_QUERY_FAILED":
      return (
        <div class="flex flex-col items-center gap-4 p-8">
          <p class="text-lg font-bold">Database error</p>
          <p class="text-sm opacity-70">{error.message}</p>
          {backToLibrary}
        </div>
      );
    case "UNKNOWN":
      return (
        <div class="flex flex-col items-center gap-4 p-8">
          <p class="text-lg font-bold">Error</p>
          <p class="text-sm opacity-70">{error.message}</p>
          {backToLibrary}
        </div>
      );
  }
}
