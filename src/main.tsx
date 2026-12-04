import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { GameProvider } from './app/application/state/GameContext';
import { gameRepository } from './app/infrastructure/DatabaseProvider';
import { App } from './app/presentation/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider repository={gameRepository}>
      <App />
    </GameProvider>
  </StrictMode>,
);

// PWA: permite instalar pelo navegador e jogar sem internet
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js');
      const registration = await navigator.serviceWorker.ready;
      const files = performance.getEntriesByType('resource').map((e) => e.name).filter((n) => n.startsWith(location.origin));
      registration.active?.postMessage({ type: 'precache', urls: ['./', ...files] });
    } catch {
      /* sem suporte a PWA (ex.: dentro do APK) */
    }
  });
}
