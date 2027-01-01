import { useBookContext } from "../context/BookContext.tsx";
import {
  type OutlineEntry,
  useTableOfContentsStore,
} from "../../../store/tableOfContents.ts";

type OutlineListProps = {
  entries: OutlineEntry[];
  currentPage: number;
  onSelect: (page: number) => void;
  level: number;
};

function OutlineList({ entries, currentPage, onSelect, level }: OutlineListProps) {
  return (
    <ul class={level > 0 ? "pl-4" : "flex flex-col gap-1"}>
      {entries.map((entry, index) => (
        <li key={`${entry.title}-${entry.page}-${index}`}>
          <button
            type="button"
            onClick={() => onSelect(entry.page)}
            class={`w-full rounded px-2 py-1 text-left cursor-pointer hover:bg-black/10 dark:hover:bg-white/10 ${
              entry.page === currentPage
                ? "bg-black/10 font-bold dark:bg-white/10"
                : ""
            }`}
          >
            {entry.title}
          </button>
          {entry.children.length > 0 && (
            <OutlineList
              entries={entry.children}
              currentPage={currentPage}
              onSelect={onSelect}
              level={level + 1}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

export default function TableOfContents() {
  const entries = useTableOfContentsStore((state) => state.entries);
  const { currentPage, goToPage } = useBookContext();

  if (entries.length === 0) {
    return <p class="p-2 text-sm opacity-60">No table of contents</p>;
  }

  return (
    <nav aria-label="Table of contents" class="p-2 text-sm">
      <OutlineList
        entries={entries}
        currentPage={currentPage}
        onSelect={goToPage}
        level={0}
      />
    </nav>
  );
}
