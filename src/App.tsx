import { Desktop } from '@/components/desktop/Desktop';
import { NotFound } from '@/components/notFound/NotFound';
import { AppStateProvider } from '@/state/AppStateContext';
import { WindowManagerProvider } from '@/state/WindowManagerContext';

/**
 * No router: the desktop lives at `/`, and anything else is a 404. `?404`
 * shows the 404 at the root too, so the page can be looked at wherever the
 * host answers an unknown address with a page of its own.
 */
const isNotFound =
  new URLSearchParams(window.location.search).has('404') || !['/', '/index.html'].includes(window.location.pathname);

export default function App() {
  if (isNotFound) return <NotFound />;
  return (
    <AppStateProvider>
      <WindowManagerProvider>
        <Desktop />
      </WindowManagerProvider>
    </AppStateProvider>
  );
}
