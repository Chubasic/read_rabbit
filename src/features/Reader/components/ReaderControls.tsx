import type { ComponentChildren } from "preact";
import { useCallback, useRef } from "preact/hooks";
import { useBookContext } from "../context/BookContext.tsx";
import useKeyPress from "../hooks/useKeyPress.ts";
import Button from "../../../components/Button.tsx";

type ReaderControlsProps = {
  children: ComponentChildren;
};

export default function ReaderControls({ children }: ReaderControlsProps) {
  const { currentPage, totalPages, prevPage, nextPage } = useBookContext();
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleNextPage = useCallback(() => {
    nextPage();
    scrollRef.current?.scrollTo(0, 0);
  }, [nextPage]);

  const handlePrevPage = useCallback(() => {
    prevPage();
    scrollRef.current?.scrollTo(0, 0);
  }, [prevPage]);

  useKeyPress("ArrowRight", handleNextPage);
  useKeyPress("ArrowLeft", handlePrevPage);

  return (
    <div class="flex flex-col items-center gap-2 w-full flex-1 min-h-0">
      <div class="flex items-center gap-3">
        <Button disabled={currentPage <= 1} onClick={handlePrevPage}>
          Prev
        </Button>
        <span>
          {currentPage} / {totalPages}
        </span>
        <Button disabled={currentPage >= totalPages} onClick={handleNextPage}>
          Next
        </Button>
      </div>
      <div ref={scrollRef} class="flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}
