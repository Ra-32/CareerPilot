import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './app/AuthContext';
import { ToastProvider } from './app/ToastContext';
import { AppRoutes } from './app/Routes';
import './styles.css';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30000 } } });
createRoot(document.getElementById('root')).render(<React.StrictMode><BrowserRouter><QueryClientProvider client={queryClient}><ToastProvider><AuthProvider><AppRoutes/></AuthProvider></ToastProvider></QueryClientProvider></BrowserRouter></React.StrictMode>);
