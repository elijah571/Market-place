import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import App from './App.jsx';
import { store } from './app/store';
import { queryClient } from './app/queryClient';
import AppBootstrap from './components/system/AppBootstrap';
import SessionExpiredDialog from './components/system/SessionExpiredDialog';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppBootstrap>
            <App />
            <SessionExpiredDialog />
          </AppBootstrap>
        </BrowserRouter>
        <ToastContainer position="top-right" autoClose={2500} newestOnTop theme="light" />
      </QueryClientProvider>
    </Provider>
  </StrictMode>
);
