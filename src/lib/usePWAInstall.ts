import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

// Module-level singleton store so beforeinstallprompt is captured IMMEDIATELY
// at boot (even while CinematicIntro is playing before PWAInstallButton mounts).
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
let globalIsInstalled = false;
let listenersInitialized = false;
const subscribers = new Set<() => void>();

function notify() {
  subscribers.forEach((cb) => cb());
}

function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function initPWAInstallListener(): void {
  if (typeof window === 'undefined' || listenersInitialized) return;
  listenersInitialized = true;
  globalIsInstalled = checkIsStandalone();

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    globalIsInstalled = true;
    globalDeferredPrompt = null;
    notify();
  });

  try {
    const mq = window.matchMedia('(display-mode: standalone)');
    const onChange = () => {
      if (checkIsStandalone()) {
        globalIsInstalled = true;
        globalDeferredPrompt = null;
        notify();
      }
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
    }
  } catch {
    // Ignore unsupported matchMedia listeners
  }
}

// Start capturing immediately on module evaluation
initPWAInstallListener();

function detectPlatform() {
  if (typeof window === 'undefined') {
    return { isIOS: false, isAndroid: false, isInAppBrowser: false };
  }
  const ua = window.navigator.userAgent || '';
  const uaLower = ua.toLowerCase();
  const isIOS =
    /iphone|ipad|ipod/.test(uaLower) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  const isAndroid = /android/.test(uaLower);
  const isInAppBrowser =
    /FBAN|FBAV|Instagram|BytedanceWebview|musical_ly|TikTok|WhatsApp|Line\/|Twitter|Snapchat/i.test(
      ua
    );
  return { isIOS, isAndroid, isInAppBrowser };
}

export function usePWAInstall() {
  const [, setTick] = useState(0);
  const [{ isIOS, isAndroid, isInAppBrowser }] = useState(detectPlatform);

  useEffect(() => {
    initPWAInstallListener();
    const forceUpdate = () => setTick((t) => t + 1);
    subscribers.add(forceUpdate);
    return () => {
      subscribers.delete(forceUpdate);
    };
  }, []);

  const install = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!globalDeferredPrompt) return 'unavailable';
    const promptEvent = globalDeferredPrompt;
    try {
      await promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      globalDeferredPrompt = null;
      if (outcome === 'accepted') {
        globalIsInstalled = true;
      }
      notify();
      return outcome;
    } catch {
      globalDeferredPrompt = null;
      notify();
      return 'unavailable';
    }
  };

  return {
    isInstallable: Boolean(globalDeferredPrompt),
    isInstalled: globalIsInstalled,
    isIOS,
    isAndroid,
    isInAppBrowser,
    install,
  };
}
