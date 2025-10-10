import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { AuthProvider } from './context/AuthProvider';
import { RouterConfig } from './router/router';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterConfig /> {/* El router debe estar dentro del AuthProvider */}
    </AuthProvider>
  </React.StrictMode>
);