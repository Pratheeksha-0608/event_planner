import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import OccasionProvider from './context/OccasionProvider';
import ErrorBoundary from './components/ui/ErrorBoundary';
import './styles/tokens.css';
import './styles/global.css';

// Entry point. Provider order matters:
// BrowserRouter (URL) -> OccasionProvider (shared state) -> App (routes).
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <OccasionProvider>
          <App />
        </OccasionProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
