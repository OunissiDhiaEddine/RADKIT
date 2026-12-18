import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AccessProvider } from './access/AccessProvider';
import { App } from './App';
import { LangProvider } from './i18n';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <AccessProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AccessProvider>
    </LangProvider>
  </StrictMode>
);
