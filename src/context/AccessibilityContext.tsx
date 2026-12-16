import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export type LineSpacingMode = 'normal' | 'relaxed' | 'loose';

export interface AccessibilitySettings {
  fontScale: number; // -1 (90%) to 3 (130%), 0 = 100%
  darkMode: boolean;
  highContrast: boolean;
  dyslexiaFont: boolean;
  lineSpacing: LineSpacingMode;
}

interface SpeechState {
  supported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  rate: number;
  activeLabel: string;
}

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  isToolbarOpen: boolean;
  setToolbarOpen: (open: boolean) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  toggleDarkMode: () => void;
  toggleHighContrast: () => void;
  toggleDyslexiaFont: () => void;
  setLineSpacing: (mode: LineSpacingMode) => void;
  resetSettings: () => void;
  announcement: string;
  announce: (message: string) => void;
  speech: SpeechState;
  speakText: (text: string, label?: string) => void;
  pauseOrResumeSpeech: () => void;
  stopSpeech: () => void;
  setSpeechRate: (rate: number) => void;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontScale: 0,
  darkMode: false,
  highContrast: false,
  dyslexiaFont: false,
  lineSpacing: 'normal',
};

const STORAGE_KEY = 'pustaka_cendekia_a11y_v2';

const FONT_SCALE_PERCENT: Record<number, number> = {
  [-1]: 90,
  0: 100,
  1: 110,
  2: 120,
  3: 130,
};

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

function loadSavedSettings(): AccessibilitySettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AccessibilitySettings>;
    return {
      fontScale:
        typeof parsed.fontScale === 'number'
          ? Math.max(-1, Math.min(3, parsed.fontScale))
          : 0,
      darkMode: Boolean(parsed.darkMode),
      highContrast: Boolean(parsed.highContrast),
      dyslexiaFont: Boolean(parsed.dyslexiaFont),
      lineSpacing:
        parsed.lineSpacing === 'relaxed' || parsed.lineSpacing === 'loose'
          ? parsed.lineSpacing
          : 'normal',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(loadSavedSettings);
  const [isToolbarOpen, setToolbarOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [speech, setSpeech] = useState<SpeechState>({
    supported: speechSupported,
    isSpeaking: false,
    isPaused: false,
    rate: 1.0,
    activeLabel: '',
  });

  const announce = useCallback((message: string) => {
    setAnnouncement('');
    window.setTimeout(() => {
      setAnnouncement(message);
    }, 30);
  }, []);

  // Apply accessibility classes and root font-size to <html>
  useEffect(() => {
    const root = document.documentElement;
    const pct = FONT_SCALE_PERCENT[settings.fontScale] ?? 100;
    root.style.fontSize = `${pct}%`;

    root.classList.toggle('dark', settings.darkMode && !settings.highContrast);
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('dyslexia-font', settings.dyslexiaFont);
    root.classList.toggle('spacing-relaxed', settings.lineSpacing === 'relaxed');
    root.classList.toggle('spacing-loose', settings.lineSpacing === 'loose');

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage failures
    }
  }, [settings]);

  // Global Alt+A shortcut for Accessibility Toolbar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setToolbarOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isToolbarOpen) {
        setToolbarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isToolbarOpen]);

  // Cleanup speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const increaseFontSize = useCallback(() => {
    setSettings((prev) => {
      const next = Math.min(3, prev.fontScale + 1);
      announce(`Ukuran teks diperbesar menjadi ${FONT_SCALE_PERCENT[next]} persen`);
      return { ...prev, fontScale: next };
    });
  }, [announce]);

  const decreaseFontSize = useCallback(() => {
    setSettings((prev) => {
      const next = Math.max(-1, prev.fontScale - 1);
      announce(`Ukuran teks diperkecil menjadi ${FONT_SCALE_PERCENT[next]} persen`);
      return { ...prev, fontScale: next };
    });
  }, [announce]);

  const toggleDarkMode = useCallback(() => {
    setSettings((prev) => {
      const nextDark = !prev.darkMode;
      announce(nextDark ? 'Mode gelap diaktifkan' : 'Mode terang diaktifkan');
      return { ...prev, darkMode: nextDark, highContrast: false };
    });
  }, [announce]);

  const toggleHighContrast = useCallback(() => {
    setSettings((prev) => {
      const nextHC = !prev.highContrast;
      announce(
        nextHC ? 'Mode kontras tinggi diaktifkan' : 'Mode kontras tinggi dimatikan'
      );
      return { ...prev, highContrast: nextHC };
    });
  }, [announce]);

  const toggleDyslexiaFont = useCallback(() => {
    setSettings((prev) => {
      const next = !prev.dyslexiaFont;
      announce(
        next ? 'Font ramah disleksia diaktifkan' : 'Font standar diaktifkan'
      );
      return { ...prev, dyslexiaFont: next };
    });
  }, [announce]);

  const setLineSpacing = useCallback(
    (mode: LineSpacingMode) => {
      setSettings((prev) => ({ ...prev, lineSpacing: mode }));
      const labelMap: Record<LineSpacingMode, string> = {
        normal: 'normal',
        relaxed: 'lega',
        loose: 'sangat lega',
      };
      announce(`Spasi baris diubah menjadi ${labelMap[mode]}`);
    },
    [announce]
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    announce('Seluruh pengaturan aksesibilitas dikembalikan ke standar');
  }, [announce]);

  const stopSpeech = useCallback(() => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    setSpeech((prev) => ({
      ...prev,
      isSpeaking: false,
      isPaused: false,
      activeLabel: '',
    }));
  }, [speechSupported]);

  const speakText = useCallback(
    (text: string, label = 'Konten Halaman') => {
      if (!speechSupported) {
        announce('Fitur pembaca teks otomatis tidak didukung oleh browser ini.');
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = speech.rate;

      utterance.onstart = () => {
        setSpeech((prev) => ({
          ...prev,
          isSpeaking: true,
          isPaused: false,
          activeLabel: label,
        }));
      };
      utterance.onend = () => {
        setSpeech((prev) => ({
          ...prev,
          isSpeaking: false,
          isPaused: false,
          activeLabel: '',
        }));
      };
      utterance.onerror = () => {
        setSpeech((prev) => ({
          ...prev,
          isSpeaking: false,
          isPaused: false,
          activeLabel: '',
        }));
      };

      window.speechSynthesis.speak(utterance);
      announce(`Mulai membacakan ${label}`);
    },
    [speechSupported, speech.rate, announce]
  );

  const pauseOrResumeSpeech = useCallback(() => {
    if (!speechSupported || !speech.isSpeaking) return;
    if (speech.isPaused) {
      window.speechSynthesis.resume();
      setSpeech((prev) => ({ ...prev, isPaused: false }));
      announce('Pembacaan suara dilanjutkan');
    } else {
      window.speechSynthesis.pause();
      setSpeech((prev) => ({ ...prev, isPaused: true }));
      announce('Pembacaan suara dijeda');
    }
  }, [speechSupported, speech.isSpeaking, speech.isPaused, announce]);

  const setSpeechRate = useCallback((rate: number) => {
    setSpeech((prev) => ({ ...prev, rate }));
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        isToolbarOpen,
        setToolbarOpen,
        increaseFontSize,
        decreaseFontSize,
        toggleDarkMode,
        toggleHighContrast,
        toggleDyslexiaFont,
        setLineSpacing,
        resetSettings,
        announcement,
        announce,
        speech,
        speakText,
        pauseOrResumeSpeech,
        stopSpeech,
        setSpeechRate,
      }}
    >
      {children}
      {/* Screen-reader live region */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility must be used inside AccessibilityProvider');
  }
  return ctx;
}

export function getFontScalePercentage(scale: number): number {
  return FONT_SCALE_PERCENT[scale] ?? 100;
}
