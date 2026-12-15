import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import LockWallpaper from '../plugins/lockWallpaper';
import { isNativeApp } from '../utils/platform';
import { useCycledVerse, useQuranVerses } from '../utils/quranVerses';
import {
  DEFAULT_QURAN_STYLE,
  QURAN_ALIGN_PRESETS,
  QURAN_COLOR_PRESETS,
  QURAN_FONT_PRESETS,
  QURAN_POSITION_PRESETS,
} from '../utils/quranStyle';
import AndroidLockOverlay from './AndroidLockOverlay';
import QuranVerseOverlay from './QuranVerseOverlay';
import StatusToast from './StatusToast';
import {
  CANVAS_WIDTH,
  COLOR_PRESETS,
  FONT_PRESETS,
  POSITION_PRESETS,
  applyWallpaperInBrowser,
  computeTextVerticalPercent,
  renderCustomWallpaperToBase64,
} from '../utils/customWallpaperCanvas';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
  'image/avif',
]);
const MAX_PHOTO_BYTES = 20 * 1024 * 1024;

export default function CustomWallpaperEditorModal({
  open,
  onClose,
  quranStyle,
  onChangeQuranStyle,
  onBackgroundSaved,
  initialWallpaper = null,
  hasBottomNav = false,
}) {
  const [photoUrl, setPhotoUrl] = useState(null);
  const [photoName, setPhotoName] = useState('');
  const [text, setText] = useState('');
  const [fontId, setFontId] = useState(FONT_PRESETS[0].id);
  const [textColor, setTextColor] = useState(COLOR_PRESETS[0].value);
  const [fontSize, setFontSize] = useState(64);
  const [positionId, setPositionId] = useState('top');
  const [verticalOffset, setVerticalOffset] = useState(0);
  const [textShadowEnabled, setTextShadowEnabled] = useState(true);
  const [showCustomTextPanel, setShowCustomTextPanel] = useState(false);

  const [showClockOverlay, setShowClockOverlay] = useState(true);
  const [showQuranPreview, setShowQuranPreview] = useState(true);
  const [busyAction, setBusyAction] = useState(null);
  const [toast, setToast] = useState(null);
  const [previewWidth, setPreviewWidth] = useState(270);

  const fileInputRef = useRef(null);
  const previewContainerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const isNative = isNativeApp();
  const verses = useQuranVerses(isNative);
  const { currentVerse, cycleNext: handleCycleVerse } = useCycledVerse(verses, isNative);

  const style = { ...DEFAULT_QURAN_STYLE, ...quranStyle };

  useEffect(() => {
    if (open) {
      setShowQuranPreview(true);
      if (initialWallpaper?.image) {
        setPhotoUrl((prev) => {
          if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
          return initialWallpaper.image;
        });
        setPhotoName(initialWallpaper.title || 'Selected wallpaper');
      }
    }
  }, [open, initialWallpaper]);

  const showToastMessage = (type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (photoUrl && photoUrl.startsWith('blob:')) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !previewContainerRef.current) return undefined;

    const element = previewContainerRef.current;
    const updateWidth = () => {
      if (element.clientWidth > 0) {
        setPreviewWidth(element.clientWidth);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open]);

  if (!open) return null;

  const activeFont = FONT_PRESETS.find((item) => item.id === fontId) ?? FONT_PRESETS[0];
  const previewScale = previewWidth / CANVAS_WIDTH;
  const textVerticalPercent = computeTextVerticalPercent(positionId, verticalOffset);

  const updateStyle = (patch) => {
    onChangeQuranStyle?.({ ...style, ...patch });
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      showToastMessage('error', 'Please select a JPEG, PNG, WebP, or HEIC photo');
      event.target.value = '';
      return;
    }

    if (file.size <= 0 || file.size > MAX_PHOTO_BYTES) {
      showToastMessage('error', 'Image must be smaller than 20 MB');
      event.target.value = '';
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    setPhotoUrl((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return nextUrl;
    });
    setPhotoName(file.name.replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 80));
    showToastMessage('success', 'Photo loaded. Adjust alignment or tap Set.');
    event.target.value = '';
  };

  const renderCanvasDataUrl = () =>
    renderCustomWallpaperToBase64({
      imageSrc: photoUrl,
      text,
      fontId,
      textColor,
      fontSize,
      positionId,
      verticalOffset,
      textShadowEnabled,
    });

  const handleSetWallpaper = async (target) => {
    try {
      setBusyAction(target);
      if (!isNative) {
        const result = await applyWallpaperInBrowser({
          imageSrc: photoUrl,
          customQuote: {
            text,
            fontId,
            textColor,
            fontSize,
            positionId,
            verticalOffset,
            textShadowEnabled,
          },
          verse: showQuranPreview ? currentVerse : null,
          quranStyle: style,
          target,
        });
        if (result.toastMessage) {
          showToastMessage('success', result.toastMessage);
        }
        return;
      }

      await LockWallpaper.saveQuranStyle(style);
      if (photoUrl) {
        const base64Image = await renderCanvasDataUrl();
        await LockWallpaper.setLockScreenFromBase64({
          base64Image,
          target,
          withQuranVerse: true,
        });
      } else {
        await LockWallpaper.applyCurrentQuranWallpaper({ target });
      }
      await LockWallpaper.startQuranLockService();
      onBackgroundSaved?.();
      showToastMessage(
        'success',
        target === 'both'
          ? 'Home and Lock set with your Quran alignment'
          : 'Lock Screen set with your Quran alignment'
      );
    } catch (error) {
      showToastMessage('error', error?.message || 'Failed to set wallpaper');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-editor-title"
      className={`fixed inset-x-0 top-0 z-50 flex flex-col bg-slate-50 ${
        hasBottomNav ? 'bottom-[calc(3.5rem+env(safe-area-inset-bottom))]' : 'bottom-0'
      }`}
    >
      {/* Top Bar */}
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
        <div className="min-w-0">
          <h2 id="custom-editor-title" className="truncate text-sm font-semibold text-slate-900 sm:text-base">
            Customize Lock Screen and Quran Verse
          </h2>
          <p className="truncate text-xs text-slate-600">
            Align the Quran verse, pick a photo, and customize styling offline
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close custom wallpaper editor"
          className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 active:scale-90"
        >
          <X className="h-5 w-5" />
        </button>
      </header>

      {/* Scrollable Editor Content */}
      <div className="relative flex-1 overflow-y-auto overflow-x-hidden px-4 py-5 pb-28 sm:px-6 lg:pb-8">
        <div className="pointer-events-none fixed inset-x-4 top-20 z-50 flex justify-center">
          <StatusToast toast={toast} />
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[minmax(0,340px)_1fr] lg:items-start">
          {/* Live 9:16 Lock Screen Preview Column */}
          <div className="flex flex-col items-center gap-3 lg:sticky lg:top-2">
            <div
              ref={previewContainerRef}
              className="relative flex aspect-[9/16] w-full max-w-[270px] flex-col overflow-hidden rounded-[2.25rem] border-[4px] border-slate-300 bg-[#0b1713] shadow-xl sm:max-w-[300px]"
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={photoName ? `Custom lock screen preview using ${photoName}` : 'Custom lock screen preview'}
                  className="absolute inset-0 h-full w-full select-none object-cover"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-x-4 bottom-14 z-30 flex items-center justify-center rounded-xl border border-dashed border-emerald-400/70 bg-black/55 px-3 py-2 text-xs font-medium text-emerald-200 backdrop-blur-xs transition hover:border-emerald-300 hover:bg-black/70"
                >
                  Tap to add photo (optional)
                </button>
              )}

              {/* Optional Styled Custom Quote Layer */}
              {text.trim() && (
                <div
                  className="pointer-events-none absolute inset-x-0 z-10 flex justify-center px-[7.4%]"
                  style={{
                    top: `${textVerticalPercent}%`,
                    transform: 'translateY(-50%)',
                  }}
                >
                  <p
                    className="whitespace-pre-wrap break-words text-center"
                    style={{
                      fontFamily: activeFont.fontFamily,
                      fontWeight: activeFont.fontWeight,
                      fontStyle: activeFont.fontStyle,
                      color: textColor,
                      fontSize: `${fontSize * previewScale}px`,
                      lineHeight: 1.28,
                      textShadow: textShadowEnabled
                        ? '0 4px 16px rgba(0, 0, 0, 0.85), 0 1px 4px rgba(0, 0, 0, 0.95)'
                        : 'none',
                    }}
                  >
                    {text}
                  </p>
                </div>
              )}

              <AndroidLockOverlay
                showOverlay={showClockOverlay}
                compact
                topPaddingClass="pt-3"
                bottomPaddingClass="pb-3"
                interactiveShortcuts={false}
              />

              {showQuranPreview && (
                <QuranVerseOverlay
                  verse={currentVerse}
                  compact
                  onCycleVerse={handleCycleVerse}
                  styleConfig={style}
                />
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setShowClockOverlay((prev) => !prev)}
                aria-pressed={!showClockOverlay}
                className="inline-flex min-h-10 touch-manipulation items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-100 active:scale-95"
              >
                {showClockOverlay ? 'Hide Clock' : 'Show Clock'}
              </button>

              <button
                type="button"
                onClick={() => setShowQuranPreview((prev) => !prev)}
                aria-pressed={showQuranPreview}
                className={`inline-flex min-h-10 touch-manipulation items-center rounded-full border px-4 py-2 text-xs font-medium transition active:scale-95 ${showQuranPreview
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
              >
                Quran Preview
              </button>
            </div>
          </div>

          {/* Editor Controls Column */}
          <div className="space-y-4">
            {/* 1. Local Photo Picker */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900">1. Background Photo</h3>
                  <p className="truncate text-xs text-slate-600">
                    {photoName || 'Using dark emerald wallpaper, or pick any photo'}
                  </p>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex shrink-0 items-center gap-2">
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoUrl((prev) => {
                          if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
                          return null;
                        });
                        setPhotoName('');
                      }}
                      className="min-h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                    >
                      Clear
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-10 shrink-0 touch-manipulation items-center rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-95"
                  >
                    {photoUrl ? 'Change Photo' : 'Choose Photo'}
                  </button>
                </div>
              </div>
            </section>

            {/* 2. Quran Verse Alignment and Position */}
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900">
                  2. Quran Verse Alignment and Placement
                </h3>

                <button
                  type="button"
                  onClick={() => {
                    onChangeQuranStyle?.(DEFAULT_QURAN_STYLE);
                    showToastMessage('success', 'Quran alignment reset to defaults');
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Reset
                </button>
              </div>

              {/* Position Presets */}
              <div>
                <p className="mb-2 text-xs font-medium text-slate-600">Vertical Zone</p>
                <div className="grid grid-cols-3 gap-2">
                  {QURAN_POSITION_PRESETS.map((preset) => {
                    const active = preset.id === style.positionId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          updateStyle({ positionId: preset.id, verticalOffset: 0 })
                        }
                        aria-pressed={active}
                        className={`min-h-10 touch-manipulation rounded-xl border px-3 py-2 text-xs font-medium transition active:scale-95 ${active
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fine Vertical Offset Slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600">
                    Fine Vertical Offset (avoid clock or subject)
                  </span>
                  <span className="tabular-nums font-semibold text-slate-900">
                    {style.verticalOffset > 0
                      ? `+${style.verticalOffset}%`
                      : `${style.verticalOffset}%`}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Fine vertical offset percentage"
                  min={-18}
                  max={18}
                  step={1}
                  value={style.verticalOffset}
                  onChange={(event) =>
                    updateStyle({ verticalOffset: Number(event.target.value) })
                  }
                  className="h-2 w-full cursor-pointer accent-emerald-600"
                />
              </div>

              {/* Text Alignment */}
              <div>
                <p className="mb-2 text-xs font-medium text-slate-600">Text Alignment</p>
                <div className="grid grid-cols-3 gap-2">
                  {QURAN_ALIGN_PRESETS.map((preset) => {
                    const active = preset.id === style.alignment;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => updateStyle({ alignment: preset.id })}
                        aria-pressed={active}
                        className={`min-h-10 touch-manipulation rounded-xl border px-3 py-2 text-xs font-medium transition active:scale-95 ${active
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 3. Quran Verse Font, Color, Size and Contrast */}
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <h3 className="text-sm font-semibold text-slate-900">
                3. Quran Verse Style and Contrast
              </h3>

              {/* Font Style */}
              <div>
                <p className="mb-2 text-xs font-medium text-slate-600">Verse Font</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {QURAN_FONT_PRESETS.map((preset) => {
                    const active = preset.id === style.fontId;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => updateStyle({ fontId: preset.id })}
                        aria-pressed={active}
                        className={`min-h-10 touch-manipulation rounded-xl border px-3 py-2 text-xs transition active:scale-95 ${active
                            ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-800'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
                          }`}
                        style={{
                          fontFamily: preset.fontFamily,
                          fontStyle: preset.fontStyle,
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Text Color Presets */}
              <div>
                <p className="mb-2 text-xs font-medium text-slate-600">Verse Text Color</p>
                <div className="flex flex-wrap items-center gap-2.5">
                  {QURAN_COLOR_PRESETS.map((preset) => {
                    const active = preset.value === style.textColor;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => updateStyle({ textColor: preset.value })}
                        aria-label={preset.label}
                        aria-pressed={active}
                        className={`h-9 w-9 touch-manipulation rounded-full border-2 transition active:scale-90 ${active
                            ? 'scale-110 border-emerald-600 ring-2 ring-emerald-500/30'
                            : 'border-slate-300 hover:border-slate-500'
                          }`}
                        style={{ backgroundColor: preset.value }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Verse Font Size Slider */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600">Verse Size</span>
                  <span className="tabular-nums font-semibold text-slate-900">{style.fontSize}px</span>
                </div>
                <input
                  type="range"
                  aria-label="Verse font size"
                  min={16}
                  max={30}
                  step={1}
                  value={style.fontSize}
                  onChange={(event) =>
                    updateStyle({ fontSize: Number(event.target.value) })
                  }
                  className="h-2 w-full cursor-pointer accent-emerald-600"
                />
              </div>

              {/* Backdrop Card and Text Shadow Toggles */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-medium text-slate-900">Dark Card Scrim</p>
                    <p className="text-[11px] text-slate-600">High-contrast verse box</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label="Dark Card Scrim"
                    aria-checked={style.showScrim}
                    onClick={() => updateStyle({ showScrim: !style.showScrim })}
                    className={`relative inline-flex h-7 w-12 shrink-0 touch-manipulation items-center rounded-full transition-colors ${style.showScrim ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${style.showScrim ? 'translate-x-6' : 'translate-x-1'
                        }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-medium text-slate-900">Text Shadow</p>
                    <p className="text-[11px] text-slate-600">Crisp over bright photos</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-label="Text Shadow"
                    aria-checked={style.textShadow}
                    onClick={() => updateStyle({ textShadow: !style.textShadow })}
                    className={`relative inline-flex h-7 w-12 shrink-0 touch-manipulation items-center rounded-full transition-colors ${style.textShadow ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${style.textShadow ? 'translate-x-6' : 'translate-x-1'
                        }`}
                    />
                  </button>
                </div>
              </div>
            </section>

            {/* 4. Optional Custom Quote Overlay */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <button
                type="button"
                onClick={() => setShowCustomTextPanel((prev) => !prev)}
                className="flex w-full items-center justify-between text-left"
              >
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    4. Optional Extra Note or Name
                  </h3>
                  <p className="text-xs text-slate-600">
                    Add a personal reminder or name onto the background photo
                  </p>
                </div>
                <span className="text-xs font-semibold text-emerald-700">
                  {showCustomTextPanel ? 'Hide' : 'Show'}
                </span>
              </button>

              {showCustomTextPanel && (
                <div className="mt-4 space-y-3 border-t border-slate-200 pt-3">
                  <textarea
                    rows={2}
                    value={text}
                    onChange={(event) => {
                      const sanitized = event.target.value
                        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
                        .slice(0, 120);
                      setText(sanitized);
                    }}
                    placeholder="Type an optional quote or reminder..."
                    maxLength={120}
                    className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {FONT_PRESETS.map((preset) => {
                      const active = preset.id === fontId;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setFontId(preset.id)}
                          className={`min-h-9 rounded-xl border px-2.5 py-1.5 text-xs ${active
                              ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-800'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                            }`}
                          style={{
                            fontFamily: preset.fontFamily,
                            fontStyle: preset.fontStyle,
                          }}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {COLOR_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setTextColor(preset.value)}
                        aria-label={preset.label}
                        className={`h-7 w-7 rounded-full border-2 ${preset.value === textColor
                            ? 'scale-110 border-emerald-600'
                            : 'border-slate-300'
                          }`}
                        style={{ backgroundColor: preset.value }}
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {POSITION_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPositionId(preset.id);
                          setVerticalOffset(0);
                        }}
                        className={`min-h-9 rounded-xl border px-2 py-1.5 text-xs ${preset.id === positionId
                            ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-800'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs text-slate-600">
                      <span>Note Size</span>
                      <span className="font-semibold text-slate-900">{fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={32}
                      max={112}
                      step={2}
                      value={fontSize}
                      onChange={(event) => setFontSize(Number(event.target.value))}
                      className="h-2 w-full cursor-pointer accent-emerald-600"
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-700">
                    <span>Note Shadow Contrast</span>
                    <input
                      type="checkbox"
                      checked={textShadowEnabled}
                      onChange={(event) => setTextShadowEnabled(event.target.checked)}
                      className="h-4 w-4 accent-emerald-600"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Desktop Action Buttons */}
            <div className="hidden gap-3 pt-1 lg:flex">
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => handleSetWallpaper('lock')}
                className="flex min-h-12 flex-[1.2] touch-manipulation items-center justify-center whitespace-nowrap rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 active:scale-[0.98] disabled:bg-slate-300 disabled:text-slate-500"
              >
                {busyAction === 'lock' ? 'Applying...' : 'Set as Lock Screen'}
              </button>
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => handleSetWallpaper('both')}
                className="flex min-h-12 flex-1 touch-manipulation items-center justify-center whitespace-nowrap rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98] disabled:bg-slate-100 disabled:text-slate-400"
              >
                {busyAction === 'both' ? 'Applying...' : 'Set on Both'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <footer
        className={`fixed inset-x-0 z-40 border-t border-slate-200 bg-white px-4 py-3 lg:hidden ${
          hasBottomNav
            ? 'bottom-[calc(3.5rem+env(safe-area-inset-bottom))]'
            : 'bottom-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]'
        }`}
      >
        <div className="mx-auto flex max-w-md items-center gap-2">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => handleSetWallpaper('lock')}
            className="flex min-h-11 flex-[1.2] touch-manipulation items-center justify-center whitespace-nowrap rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:bg-slate-300 disabled:text-slate-500"
          >
            {busyAction === 'lock' ? 'Applying...' : 'Set as Lock Screen'}
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => handleSetWallpaper('both')}
            className="flex min-h-11 flex-1 touch-manipulation items-center justify-center whitespace-nowrap rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98] disabled:bg-slate-100 disabled:text-slate-400"
          >
            {busyAction === 'both' ? 'Applying...' : 'Set on Both'}
          </button>
        </div>
      </footer>
    </div>
  );
}
