import { ErrorBoundary } from "preact-iso"
import { Suspense } from "preact/compat"
import Library from "./Library.tsx";



export default function LibraryScreen() {
  return (
    <ErrorBoundary onError={(e) => console.error(e)}>
      <Suspense fallback={<div>Use Skeleton loader component</div>}>
        <Library />
      </Suspense>
    </ErrorBoundary>
  );
}
