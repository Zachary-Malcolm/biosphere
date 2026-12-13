import type { RouteObject } from 'react-router';
import { AppShell } from './app/AppShell';
import HomePage from './routes/HomePage';
import AnimalCellPage from './routes/AnimalCellPage';
import ProcessesPage from './routes/ProcessesPage';
import AboutModelsPage from './routes/AboutModelsPage';
import { PlaceholderPage } from './routes/PlaceholderPage';
import { NotFoundPage, RouteError } from './routes/NotFoundPage';

// Page components are light (text + layout). Heavy 3D scenes are lazy-loaded *inside* pages,
// so the page shell appears immediately and three.js never ships with the home page.
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'cells/animal', element: <AnimalCellPage /> },
      { path: 'cells/bacterial', element: <PlaceholderPage to="/cells/bacterial" /> },
      { path: 'organisms/amoeba', element: <PlaceholderPage to="/organisms/amoeba" /> },
      { path: 'processes', element: <ProcessesPage /> },
      { path: 'studio', element: <PlaceholderPage to="/studio" /> },
      { path: 'atlas', element: <PlaceholderPage to="/atlas" /> },
      { path: 'about-models', element: <AboutModelsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
