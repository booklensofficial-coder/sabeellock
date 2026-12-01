export const QURAN_STYLE_STORAGE_KEY = 'quran_verse_style_v1';

export const QURAN_FONT_PRESETS = [
  {
    id: 'amiri',
    label: 'Amiri',
    fontFamily: '"AmiriLocal", "Noto Naskh Arabic", serif',
    fontWeight: '400',
    fontStyle: 'normal',
  },
  {
    id: 'bold-sans',
    label: 'Bold Sans',
    fontFamily: '"Outfit", system-ui, sans-serif',
    fontWeight: '700',
    fontStyle: 'normal',
  },
  {
    id: 'serif',
    label: 'Serif',
    fontFamily: 'Georgia, Cambria, "Times New Roman", serif',
    fontWeight: '600',
    fontStyle: 'normal',
  },
  {
    id: 'mono',
    label: 'Mono',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    fontWeight: '600',
    fontStyle: 'normal',
  },
];

export const QURAN_COLOR_PRESETS = [
  { id: 'white', label: 'Pure White', value: '#ffffff' },
  { id: 'gold', label: 'Warm Gold', value: '#f5d07a' },
  { id: 'ivory', label: 'Soft Ivory', value: '#e4e4e7' },
  { id: 'emerald', label: 'Emerald', value: '#6ee7b7' },
  { id: 'sky', label: 'Sky Blue', value: '#7dd3fc' },
  { id: 'rose', label: 'Soft Rose', value: '#fda4af' },
  { id: 'charcoal', label: 'Obsidian', value: '#18181b' },
];

export const QURAN_POSITION_PRESETS = [
  { id: 'top', label: 'Top', basePercent: 44 },
  { id: 'center', label: 'Center', basePercent: 59 },
  { id: 'bottom', label: 'Bottom', basePercent: 72 },
];

export const QURAN_ALIGN_PRESETS = [
  { id: 'left', label: 'Left' },
  { id: 'center', label: 'Center' },
  { id: 'right', label: 'Right' },
];

export const DEFAULT_QURAN_STYLE = {
  positionId: 'center',
  verticalOffset: 0,
  alignment: 'center',
  fontId: 'amiri',
  textColor: '#ffffff',
  fontSize: 22,
  showScrim: true,
  textShadow: true,
};

const VALID_POSITIONS = new Set(QURAN_POSITION_PRESETS.map((p) => p.id));
const VALID_ALIGNMENTS = new Set(QURAN_ALIGN_PRESETS.map((a) => a.id));
const VALID_FONTS = new Set(QURAN_FONT_PRESETS.map((f) => f.id));
const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function sanitizeQuranStyle(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_QURAN_STYLE;

  const positionId = VALID_POSITIONS.has(raw.positionId)
    ? raw.positionId
    : DEFAULT_QURAN_STYLE.positionId;
  const alignment = VALID_ALIGNMENTS.has(raw.alignment)
    ? raw.alignment
    : DEFAULT_QURAN_STYLE.alignment;
  const fontId = VALID_FONTS.has(raw.fontId)
    ? raw.fontId
    : DEFAULT_QURAN_STYLE.fontId;
  const textColor =
    typeof raw.textColor === 'string' && HEX_COLOR_PATTERN.test(raw.textColor)
      ? raw.textColor
      : DEFAULT_QURAN_STYLE.textColor;

  const numericOffset = Number(raw.verticalOffset);
  const verticalOffset = Number.isFinite(numericOffset)
    ? Math.min(18, Math.max(-18, Math.round(numericOffset)))
    : DEFAULT_QURAN_STYLE.verticalOffset;

  const numericSize = Number(raw.fontSize);
  const fontSize = Number.isFinite(numericSize)
    ? Math.min(30, Math.max(16, Math.round(numericSize)))
    : DEFAULT_QURAN_STYLE.fontSize;

  return {
    positionId,
    verticalOffset,
    alignment,
    fontId,
    textColor,
    fontSize,
    showScrim:
      typeof raw.showScrim === 'boolean' ? raw.showScrim : DEFAULT_QURAN_STYLE.showScrim,
    textShadow:
      typeof raw.textShadow === 'boolean' ? raw.textShadow : DEFAULT_QURAN_STYLE.textShadow,
  };
}

export function computeQuranYPercent(positionId, verticalOffset = 0) {
  const preset =
    QURAN_POSITION_PRESETS.find((item) => item.id === positionId) ??
    QURAN_POSITION_PRESETS[1];
  return Math.min(80, Math.max(20, preset.basePercent + verticalOffset));
}

export function loadSavedQuranStyle() {
  try {
    const raw = localStorage.getItem(QURAN_STYLE_STORAGE_KEY);
    if (!raw) return DEFAULT_QURAN_STYLE;
    return sanitizeQuranStyle(JSON.parse(raw));
  } catch {
    return DEFAULT_QURAN_STYLE;
  }
}

export function saveQuranStyleLocally(style) {
  try {
    const sanitized = sanitizeQuranStyle(style);
    localStorage.setItem(QURAN_STYLE_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
