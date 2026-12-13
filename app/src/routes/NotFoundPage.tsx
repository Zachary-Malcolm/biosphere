import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { ContentPage, usePageTitle } from '../components/layout';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <ContentPage>
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <Link to="/" className="btn">
        Go to the home page
      </Link>
    </ContentPage>
  );
}

/** Shown if a route throws while loading or rendering. */
export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'Something went wrong.';
  return (
    <ContentPage>
      <h1>This page could not be shown</h1>
      <p>{message}</p>
      <a href={import.meta.env.BASE_URL} className="btn">
        Reload BIOSPHERE
      </a>
    </ContentPage>
  );
}
