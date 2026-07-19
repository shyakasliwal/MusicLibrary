import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import MusicLibrary from './MusicLibrary';
import { removeLegacyMockWorker } from './utils/serviceWorker';

async function bootstrap() {
  const needsReload = await removeLegacyMockWorker().catch(() => false);

  if (needsReload) {
    window.location.reload();
    return;
  }

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <MusicLibrary role="admin" />
    </StrictMode>,
  );
}

bootstrap();
