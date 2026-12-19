import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import './index.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App path={window.location.pathname} />
  </StrictMode>
);

// Built pages already contain their HTML. The development server sends an empty one.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
