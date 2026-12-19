import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AccessProvider } from './access/AccessProvider';
import { App } from './App';
import { LangProvider } from './i18n';
import { AUTHOR, OFFICIAL_URL, YEAR, isOfficialHost, showUnauthorisedCopy } from './lib/origin';
import './styles.css';

const root = document.getElementById('root')!;

console.info(`%cRADKIT © ${YEAR} ${AUTHOR}. All rights reserved. Official app: ${OFFICIAL_URL}`, 'font-weight:600');

if (!isOfficialHost()) showUnauthorisedCopy(root);
else
  createRoot(root).render(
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
