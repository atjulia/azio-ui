import './site.css';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { loadPage } from './routes.tsx';

const path = location.pathname.slice(import.meta.env.BASE_URL.length - 1);
const page = await loadPage(path);
const root = document.getElementById('root')!;

// In development, the page does not come ready from the server.
if (root.firstElementChild) hydrateRoot(root, <App page={page} />);
else {
  document.title = page.title;
  createRoot(root).render(<App page={page} />);
}
