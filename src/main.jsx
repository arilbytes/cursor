import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/dm-sans/400.css';
import '@fontsource/dm-sans/500.css';
import '@fontsource/dm-sans/600.css';
import '@fontsource/dm-sans/700.css';
import App from './App.jsx';
import './styles/theme.css';

async function configureShell() {
  if (import.meta.env.PROD && !Capacitor.isNativePlatform()) {
    registerSW({ immediate: true });
    return;
  }
  if (!Capacitor.isNativePlatform()) return;

  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: '#0B1739' });
    await StatusBar.setStyle({ style: Style.Dark });
  } catch {
    // Status bar styling is only available inside the Android shell.
  }
}

configureShell();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
