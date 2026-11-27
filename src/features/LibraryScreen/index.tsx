import { ErrorBoundary } from "preact-iso"
import { Suspense } from "preact/compat"
import Library from "./Library.tsx";

type LibraryScreenProps = {

}

export default function LibraryScreen(props: LibraryScreenProps) {


  return (
    <div>
      <ErrorBoundary onError={(e) => console.error(e)}>
        <Suspense fallback={<div>Use Skeleton loader component</div>}>
          <Library />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
