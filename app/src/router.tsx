import type { RouteObject } from 'react-router';
import { AppShell } from './app/AppShell';
import HomePage from './routes/HomePage';
import ProcessesPage from './routes/ProcessesPage';
import { PlaceholderPage } from './routes/PlaceholderPage';
import { NotFoundPage, RouteError } from './routes/NotFoundPage';

function RouteLoading() {
  return (
    <p className="route-loading" role="status">
      Loading…
    </p>
  );
}

// Text-only pages ship in the entry chunk. Content-heavy pages (concept records, sources) are
// lazy routes, and their 3D scenes are lazy-loaded again *inside* the page, so the home page
// carries neither the content library nor three.js.
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteError />,
    HydrateFallback: RouteLoading,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'cells/animal',
        lazy: async () => ({ Component: (await import('./routes/AnimalCellPage')).default }),
      },
      { path: 'cells/bacterial', element: <PlaceholderPage to="/cells/bacterial" /> },
      { path: 'organisms/amoeba', element: <PlaceholderPage to="/organisms/amoeba" /> },
      { path: 'processes', element: <ProcessesPage /> },
      { path: 'studio', element: <PlaceholderPage to="/studio" /> },
      { path: 'atlas', element: <PlaceholderPage to="/atlas" /> },
      {
        path: 'about-models',
        lazy: async () => ({ Component: (await import('./routes/AboutModelsPage')).default }),
      },
      // Developer tools: only in dev builds (the import is dropped from production bundles).
      ...(import.meta.env.DEV
        ? [
            {
              path: 'dev/sim',
              lazy: async () => ({ Component: (await import('./routes/dev/DevSimPage')).default }),
            },
          ]
        : []),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
