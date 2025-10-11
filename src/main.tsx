import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { RouterConfig } from './router/router';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterConfig />
  </React.StrictMode>
);