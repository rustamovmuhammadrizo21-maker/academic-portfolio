import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from './hooks/useTheme';
import { LanguageProvider } from './hooks/useLanguage';
import { PortfolioProvider } from './hooks/usePortfolio';
import App from './App';
import './styles/tokens.css';
import './styles/surfaces.css';
import './styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <PortfolioProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </PortfolioProvider>
      </LanguageProvider>
    </ThemeProvider>
  </React.StrictMode>
);
