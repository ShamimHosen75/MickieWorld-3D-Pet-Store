import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './App';

const ThumbStage = lazy(() => import('./three/ThumbStage'));

const params = new URLSearchParams(window.location.search);
const thumb = params.get('thumb');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {thumb ? (
      <Suspense fallback={null}>
        <ThumbStage spec={thumb} />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
