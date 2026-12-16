import { ErrorBoundary } from "preact-iso"
import { Suspense } from "preact/compat"
import Library from "./Library.tsx";



export default function LibraryScreen() {
  return (
    <ErrorBoundary onError={(e) => console.error("Error occured:", e)}>
      <Suspense fallback={<div><span>Loading...</span>Use Skeleton loader component</div>}>
        <Library />
      </Suspense>
    </ErrorBoundary>
  );
}
