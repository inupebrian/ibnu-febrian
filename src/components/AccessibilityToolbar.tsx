import { useEffect, useRef } from 'react';
import {
  Accessibility,
  Contrast,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Square,
  Sun,
  Type,
  Volume2,
  X,
} from 'lucide-react';
import {
  getFontScalePercentage,
  LineSpacingMode,
  useAccessibility,
} from '../context/AccessibilityContext';

export function AccessibilityToolbar() {
  const {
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
    speech,
    speakText,
    pauseOrResumeSpeech,
    stopSpeech,
  } = useAccessibility();

  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isToolbarOpen) {
      panelRef.current?.focus();
    }
  }, [isToolbarOpen]);

  const handleReadMainContent = () => {
    const main = document.getElementById('main-content');
    const heading = main?.querySelector('h1')?.textContent ?? 'Pustaka Cendekia';
    const rawText = (main?.innerText ?? '').replace(/\s+/g, ' ').trim().slice(0, 1200);
    if (rawText) {
      speakText(rawText, heading);
    }
  };

  const hasCustomSettings =
    settings.fontScale !== 0 ||
    settings.darkMode ||
    settings.highContrast ||
    settings.dyslexiaFont ||
    settings.lineSpacing !== 'normal';

  const fontPercent = getFontScalePercentage(settings.fontScale);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {isToolbarOpen && (
        <div
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="false"
          aria-labelledby="a11y-panel-title"
          className="w-[330px] sm:w-[360px] max-h-[82vh] overflow-y-auto bg-white dark:bg-[#112036] border border-[#E2E8F0] dark:border-[#243A59] rounded-lg shadow-lg p-5 text-[#172B45] dark:text-slate-100 space-y-5"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2E8F0] dark:border-[#243A59]">
            <div>
              <h2
                id="a11y-panel-title"
                className="text-base font-bold text-[#142B4A] dark:text-white"
              >
                Alat Aksesibilitas
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                Standar WCAG 2.2 AA · Pintasan Alt + A
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setToolbarOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Tutup panel aksesibilitas"
              className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#64748B] hover:text-[#142B4A] dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#182B47] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 1. Ukuran Teks */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>Ukuran Teks</span>
              <span className="font-mono tabular-nums text-[#245B91] dark:text-sky-300">
                {fontPercent}%
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={decreaseFontSize}
                disabled={settings.fontScale <= -1}
                aria-label="Perkecil ukuran teks"
                className="h-11 px-3 inline-flex items-center justify-center gap-2 border border-[#E2E8F0] dark:border-[#243A59] rounded-md text-xs font-semibold hover:bg-[#F7F9FC] dark:hover:bg-[#182B47] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
                Perkecil (A-)
              </button>
              <button
                type="button"
                onClick={increaseFontSize}
                disabled={settings.fontScale >= 3}
                aria-label="Perbesar ukuran teks"
                className="h-11 px-3 inline-flex items-center justify-center gap-2 border border-[#E2E8F0] dark:border-[#243A59] rounded-md text-xs font-semibold hover:bg-[#F7F9FC] dark:hover:bg-[#182B47] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Perbesar (A+)
              </button>
            </div>
          </div>

          {/* 2. Mode Visual: Gelap, Kontras Tinggi, Font Disleksia */}
          <div className="space-y-2">
            <p className="text-xs font-semibold">Tampilan &amp; Keterbacaan</p>
            <div className="space-y-2">
              <button
                type="button"
                aria-pressed={settings.darkMode}
                onClick={toggleDarkMode}
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-md border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  settings.darkMode
                    ? 'bg-[#142B4A] text-white border-[#142B4A] dark:bg-[#245B91] dark:border-[#245B91]'
                    : 'bg-white dark:bg-[#0B1524] border-[#E2E8F0] dark:border-[#243A59] hover:bg-[#F7F9FC] dark:hover:bg-[#182B47]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {settings.darkMode ? (
                    <Sun className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Moon className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>Mode Gelap (Dark Mode)</span>
                </span>
                <span className="font-mono text-[11px]">
                  {settings.darkMode ? 'Aktif' : 'Mati'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={settings.highContrast}
                onClick={toggleHighContrast}
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-md border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  settings.highContrast
                    ? 'bg-[#142B4A] text-white border-[#142B4A]'
                    : 'bg-white dark:bg-[#0B1524] border-[#E2E8F0] dark:border-[#243A59] hover:bg-[#F7F9FC] dark:hover:bg-[#182B47]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Contrast className="w-4 h-4" aria-hidden="true" />
                  <span>Kontras Tinggi (WCAG AAA)</span>
                </span>
                <span className="font-mono text-[11px]">
                  {settings.highContrast ? 'Aktif' : 'Mati'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={settings.dyslexiaFont}
                onClick={toggleDyslexiaFont}
                className={`w-full min-h-[44px] px-3.5 py-2 rounded-md border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  settings.dyslexiaFont
                    ? 'bg-[#142B4A] text-white border-[#142B4A] dark:bg-[#245B91] dark:border-[#245B91]'
                    : 'bg-white dark:bg-[#0B1524] border-[#E2E8F0] dark:border-[#243A59] hover:bg-[#F7F9FC] dark:hover:bg-[#182B47]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Type className="w-4 h-4" aria-hidden="true" />
                  <span>Font Ramah Disleksia</span>
                </span>
                <span className="font-mono text-[11px]">
                  {settings.dyslexiaFont ? 'Aktif' : 'Mati'}
                </span>
              </button>
            </div>
          </div>

          {/* 3. Spasi Baris */}
          <div className="space-y-2">
            <p className="text-xs font-semibold">Spasi Baris Teks</p>
            <div
              role="group"
              aria-label="Pilih spasi baris teks"
              className="grid grid-cols-3 gap-1 p-1 bg-[#F7F9FC] dark:bg-[#0B1524] border border-[#E2E8F0] dark:border-[#243A59] rounded-md"
            >
              {(
                [
                  { id: 'normal', label: 'Normal' },
                  { id: 'relaxed', label: 'Lega' },
                  { id: 'loose', label: 'Ekstra' },
                ] as { id: LineSpacingMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={settings.lineSpacing === opt.id}
                  onClick={() => setLineSpacing(opt.id)}
                  className={`h-9 text-xs font-medium rounded transition-colors cursor-pointer ${
                    settings.lineSpacing === opt.id
                      ? 'bg-[#142B4A] text-white dark:bg-[#245B91]'
                      : 'text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Pembaca Suara (Text-to-Speech) */}
          <div className="space-y-2 pt-3 border-t border-[#E2E8F0] dark:border-[#243A59]">
            <p className="text-xs font-semibold">Pembaca Teks Otomatis (Text-to-Speech)</p>
            {speech.supported ? (
              <div className="space-y-2">
                {speech.isSpeaking ? (
                  <div className="space-y-2">
                    <p className="text-xs text-[#245B91] dark:text-sky-300 truncate">
                      Membacakan: {speech.activeLabel}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={pauseOrResumeSpeech}
                        className="h-10 px-3 inline-flex items-center justify-center gap-1.5 bg-[#142B4A] text-white dark:bg-[#245B91] rounded-md text-xs font-medium cursor-pointer"
                      >
                        {speech.isPaused ? (
                          <>
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            Lanjutkan
                          </>
                        ) : (
                          <>
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                            Jeda
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={stopSpeech}
                        className="h-10 px-3 inline-flex items-center justify-center gap-1.5 border border-[#E2E8F0] dark:border-[#243A59] rounded-md text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#182B47] cursor-pointer"
                      >
                        <Square className="w-3.5 h-3.5" aria-hidden="true" />
                        Hentikan
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleReadMainContent}
                    className="w-full h-11 px-3.5 inline-flex items-center justify-center gap-2 border border-[#245B91] text-[#245B91] dark:border-sky-400 dark:text-sky-300 hover:bg-[#E8F1FA] dark:hover:bg-[#182B47] rounded-md text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                    Bacakan Halaman Ini
                  </button>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Browser Anda tidak mendukung sintesis suara bawaan. Gunakan pembaca layar sistem.
              </p>
            )}
          </div>

          {/* 5. Reset */}
          <div className="pt-2 border-t border-[#E2E8F0] dark:border-[#243A59]">
            <button
              type="button"
              onClick={resetSettings}
              className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-medium text-[#64748B] dark:text-slate-300 hover:text-[#142B4A] dark:hover:text-white border border-[#E2E8F0] dark:border-[#243A59] rounded-md hover:bg-[#F7F9FC] dark:hover:bg-[#182B47] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Atur Ulang Pengaturan Aksesibilitas
            </button>
          </div>
        </div>
      )}

      {/* Floating Accessible Trigger */}
      <button
        ref={triggerRef}
        type="button"
        data-hc-primary="true"
        onClick={() => setToolbarOpen(!isToolbarOpen)}
        aria-expanded={isToolbarOpen}
        aria-label="Buka alat aksesibilitas (Pintasan Alt + A)"
        className="h-12 px-4 inline-flex items-center gap-2 rounded-lg bg-[#142B4A] hover:bg-[#245B91] dark:bg-[#245B91] dark:hover:bg-[#3370AB] text-white text-xs sm:text-sm font-semibold shadow-md transition-colors whitespace-nowrap cursor-pointer"
      >
        <Accessibility className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Aksesibilitas</span>
        {hasCustomSettings && (
          <span className="font-mono text-[11px] opacity-90">· Aktif</span>
        )}
      </button>
    </div>
  );
}
