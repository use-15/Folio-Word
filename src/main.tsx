import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import 'katex/dist/katex.min.css';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
  try {
    registerSW({
      immediate: true,
      onRegisterError() {
        // Ignore registration failures inside restricted preview sandboxes
      },
    });
  } catch {
    // No-op when service workers are unavailable
  }
}

createRoot(document.getElementById('root')!).render(<App />);
