import { LocationProvider, Router, lazy, Route, ErrorBoundary } from "preact-iso";
import { Suspense } from "preact/compat";
import Layout from "./layouts/layout.tsx";

const Reader = lazy(() => import("./features/Reader/index.tsx"));
const LibraryScreen = lazy(() => import("./features/LibraryScreen/index.tsx"))

function App() {
  return (
    <Layout>
      <h1 class="text-center text-4xl">Hello there</h1>

      <LocationProvider>
        <ErrorBoundary onError={(e) => console.error(e)}>
          <Suspense fallback={<div>Use Skeleton loader component</div>}>
            <Router>
              <Route path="/" component={LibraryScreen} />
              <Route path="/read/:bookId" component={Reader} />
            </Router>
          </Suspense>
        </ErrorBoundary>
      </LocationProvider>
    </Layout>
  );
}

export default App;
