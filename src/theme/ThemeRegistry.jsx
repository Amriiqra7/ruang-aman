'use client';

import { AppRouterCacheProvider } from '@mui/material-nextjs/v16-appRouter';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Toaster } from 'react-hot-toast';
import theme from './theme';
import { AuthProvider } from '@/context/AuthContext';

export default function ThemeRegistry({ children }) {
  return (
    <AppRouterCacheProvider options={{ enableCssLayer: false }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>{children}</AuthProvider>
        <Toaster
          position="top-center"
          gutter={10}
          toastOptions={{
            duration: 4000,
            style: {
              fontSize: '0.85rem',
              fontWeight: 600,
              maxWidth: 520,
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid #E8E5F0',
              color: '#252538',
              boxShadow: '0 10px 30px rgba(37, 37, 56, 0.12)',
            },
            success: { iconTheme: { primary: '#305F4E', secondary: '#FFFFFF' } },
            error: { iconTheme: { primary: '#C84B31', secondary: '#FFFFFF' } },
            loading: { iconTheme: { primary: '#514B7D', secondary: '#FFFFFF' } },
          }}
        />
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}