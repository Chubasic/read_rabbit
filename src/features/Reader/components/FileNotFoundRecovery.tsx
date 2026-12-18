import { useState } from "preact/hooks";
import { FileUploadInput } from "../../../components/FileUploadInput.tsx";
import Button from "../../../components/Button.tsx";
import { patchBook } from "../api/index.ts";
import {
  normalizeBookError,
  type BookError,
} from "../../../types/errors.ts";

type Props = {
  bookId: string;
  missingPath: string;
  onRecovered: () => void;
  onCancel: () => void;
};

export default function FileNotFoundRecovery(
  { bookId, missingPath, onRecovered, onCancel }: Props,
) {
  const [error, setError] = useState<BookError | null>(null);

  async function handleFilesSelected(filesMap: Map<string, File> | null) {
    if (!filesMap) return;
    const [path] = filesMap.keys();
    if (!path) return;
    try {
      await patchBook({ id: bookId, path });
      onRecovered();
    } catch (e) {
      setError(normalizeBookError(e));
    }
  }

  return (
    <div class="flex flex-col items-center gap-4 p-8">
      <p class="text-lg font-bold">Book file is missing</p>
      <p class="text-sm opacity-70 break-all">{missingPath}</p>
      {error && <p class="text-sm text-red-500">{error.message}</p>}
      <div class="flex gap-2">
        <FileUploadInput onFilesChange={handleFilesSelected}>
          Locate File…
        </FileUploadInput>
        <Button onClick={onCancel}>Back to Library</Button>
      </div>
    </div>
  );
}
