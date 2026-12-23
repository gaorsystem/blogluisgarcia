import {createRoot} from 'react-dom/client';
import {initPWAInstallListener} from './lib/usePWAInstall';
import App from './App.tsx';
import './index.css';

// Capture native PWA install event before React renders CinematicIntro
initPWAInstallListener();

createRoot(document.getElementById('root')!).render(<App />);
