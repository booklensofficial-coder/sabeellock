import {
  DEFAULT_QURAN_STYLE,
  QURAN_FONT_PRESETS,
  computeQuranYPercent,
} from '../utils/quranStyle';

export default function QuranVerseOverlay({
  verse,
  compact = false,
  onCycleVerse,
  styleConfig = DEFAULT_QURAN_STYLE,
}) {
  if (!verse) return null;

  const style = { ...DEFAULT_QURAN_STYLE, ...styleConfig };
  const topPercent = computeQuranYPercent(style.positionId, style.verticalOffset);
  const fontPreset =
    QURAN_FONT_PRESETS.find((item) => item.id === style.fontId) ??
    QURAN_FONT_PRESETS[0];

  const alignClass =
    style.alignment === 'left'
      ? 'text-left'
      : style.alignment === 'right'
        ? 'text-right'
        : 'text-center';

  const footerJustifyClass =
    style.alignment === 'left'
      ? 'justify-start'
      : style.alignment === 'right'
        ? 'justify-end'
        : 'justify-center';

  const totalChars =
    (verse.arabic?.length || 0) +
    (verse.transliteration?.length || 0) +
    (verse.translation?.length || 0);
  const lengthFit =
    totalChars > 700
      ? 0.52
      : totalChars > 460
        ? 0.64
        : totalChars > 300
          ? 0.78
          : totalChars > 190
            ? 0.88
            : 1;

  const arabicFontPx = (compact ? Math.round(style.fontSize * 0.68) : style.fontSize) * lengthFit;
  const translitFontPx =
    (compact
      ? Math.max(8.5, Math.round(style.fontSize * 0.43))
      : Math.max(11, Math.round(style.fontSize * 0.56))) * lengthFit;
  const meaningFontPx =
    (compact
      ? Math.max(8, Math.round(style.fontSize * 0.39))
      : Math.max(10.5, Math.round(style.fontSize * 0.52))) * lengthFit;
  const refFontPx =
    (compact
      ? Math.max(8, Math.round(style.fontSize * 0.38))
      : Math.max(10, Math.round(style.fontSize * 0.48))) * Math.max(0.82, lengthFit);

  const isDarkText = style.textColor.toLowerCase() === '#18181b';
  const translitColor = isDarkText ? 'rgba(24, 24, 27, 0.9)' : '#f4f4f5';
  const meaningColor = isDarkText ? 'rgba(24, 24, 27, 0.78)' : '#d4d4d8';
  const refColor = isDarkText ? '#065f46' : '#6ee7b7';
  const textShadowStyle = style.textShadow
    ? isDarkText
      ? '0 1px 6px rgba(255, 255, 255, 0.45)'
      : '0 2px 10px rgba(0, 0, 0, 0.9), 0 1px 3px rgba(0, 0, 0, 0.95)'
    : 'none';

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 z-20 flex justify-center transition-all duration-150 ${
        compact ? 'px-3' : 'px-5'
      } -translate-y-1/2`}
      style={{ top: `${topPercent}%` }}
    >
      <div
        className={`w-full rounded-2xl ${alignClass} ${
          compact ? 'max-w-[92%] px-3 py-2.5' : 'max-w-sm px-4 py-3.5'
        } ${
          style.showScrim
            ? 'border border-zinc-700 bg-[#111317]/92 shadow-xl'
            : 'border border-transparent bg-transparent'
        }`}
      >
        <p
          dir="rtl"
          lang="ar"
          className="whitespace-pre-line"
          style={{
            fontFamily: fontPreset.fontFamily,
            fontWeight: fontPreset.fontWeight,
            fontStyle: fontPreset.fontStyle,
            color: style.textColor,
            fontSize: `${arabicFontPx}px`,
            lineHeight: 1.62,
            textShadow: textShadowStyle,
          }}
        >
          {verse.arabic}
        </p>

        <p
          style={{
            color: translitColor,
            fontSize: `${translitFontPx}px`,
            lineHeight: 1.4,
            marginTop: compact ? '5px' : '7px',
            textShadow: textShadowStyle,
          }}
        >
          {verse.transliteration}
        </p>

        {verse.translation && (
          <p
            style={{
              color: meaningColor,
              fontSize: `${meaningFontPx}px`,
              lineHeight: 1.38,
              marginTop: compact ? '3px' : '5px',
              textShadow: textShadowStyle,
            }}
          >
            {verse.translation}
          </p>
        )}

        <div
          className={`flex items-center gap-2 ${footerJustifyClass}`}
          style={{ marginTop: compact ? '5px' : '8px' }}
        >
          <span
            className="font-semibold tracking-wide"
            style={{
              color: refColor,
              fontSize: `${refFontPx}px`,
              textShadow: style.showScrim ? 'none' : textShadowStyle,
            }}
          >
            {verse.reference}
          </span>

          {onCycleVerse && (
            <button
              type="button"
              onClick={onCycleVerse}
              className="pointer-events-auto rounded-full border border-zinc-600 bg-[#1d2026] px-2.5 py-0.5 text-[10px] font-medium text-white transition hover:bg-[#2a2e36] active:scale-95"
            >
              Next Verse
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
