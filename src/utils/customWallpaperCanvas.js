import {
  DEFAULT_QURAN_STYLE,
  QURAN_FONT_PRESETS,
  computeQuranYPercent,
} from './quranStyle';

export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 2400;

export const FONT_PRESETS = [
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
    id: 'display',
    label: 'Light Display',
    fontFamily: '"Outfit", system-ui, sans-serif',
    fontWeight: '400',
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

export const COLOR_PRESETS = [
  { id: 'white', label: 'Pure White', value: '#ffffff' },
  { id: 'gold', label: 'Warm Gold', value: '#f5d07a' },
  { id: 'ivory', label: 'Soft Ivory', value: '#e4e4e7' },
  { id: 'emerald', label: 'Emerald', value: '#6ee7b7' },
  { id: 'sky', label: 'Sky Blue', value: '#7dd3fc' },
  { id: 'rose', label: 'Soft Rose', value: '#fda4af' },
  { id: 'charcoal', label: 'Obsidian', value: '#18181b' },
];

export const POSITION_PRESETS = [
  { id: 'top', label: 'Top', basePercent: 26 },
  { id: 'center', label: 'Center', basePercent: 52 },
  { id: 'bottom', label: 'Bottom', basePercent: 76 },
];

export function computeTextVerticalPercent(positionId, verticalOffset) {
  const preset = POSITION_PRESETS.find((item) => item.id === positionId) ?? POSITION_PRESETS[1];
  const raw = preset.basePercent + verticalOffset;
  return Math.min(86, Math.max(12, raw));
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load selected photo'));
    img.src = src;
  });
}

function wrapTextLines(ctx, text, maxWidth) {
  const paragraphs = text.split('\n');
  const lines = [];

  for (const paragraph of paragraphs) {
    if (!paragraph.trim()) {
      lines.push('');
      continue;
    }

    const words = paragraph.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = '';
        }

        // Break very long single tokens across lines if needed
        if (ctx.measureText(word).width > maxWidth) {
          let chunk = '';
          for (const char of word) {
            if (ctx.measureText(chunk + char).width <= maxWidth) {
              chunk += char;
            } else {
              if (chunk) lines.push(chunk);
              chunk = char;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = word;
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

async function createComposedWallpaperCanvas({
  imageSrc,
  customQuote = null,
  verse = null,
  quranStyle = null,
}) {
  if (document.fonts?.load) {
    await Promise.allSettled([
      document.fonts.load('400 60px "AmiriLocal"'),
      document.fonts.load('600 48px "Outfit"'),
    ]);
  }
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }

  if (imageSrc) {
    const img = await loadImage(imageSrc);
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const targetRatio = CANVAS_WIDTH / CANVAS_HEIGHT;
    let sx = 0;
    let sy = 0;
    let sWidth = img.naturalWidth;
    let sHeight = img.naturalHeight;

    if (imgRatio > targetRatio) {
      sWidth = img.naturalHeight * targetRatio;
      sx = (img.naturalWidth - sWidth) / 2;
    } else {
      sHeight = img.naturalWidth / targetRatio;
      sy = (img.naturalHeight - sHeight) / 2;
    }

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  } else {
    ctx.fillStyle = '#0b1713';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  const trimmedText = customQuote?.text?.trim();
  if (trimmedText) {
    const {
      fontId,
      textColor,
      fontSize,
      positionId,
      verticalOffset,
      textShadowEnabled,
    } = customQuote;
    const fontPreset = FONT_PRESETS.find((item) => item.id === fontId) ?? FONT_PRESETS[0];
    ctx.font = `${fontPreset.fontStyle} ${fontPreset.fontWeight} ${fontSize}px ${fontPreset.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const maxTextWidth = CANVAS_WIDTH - 160;
    const lines = wrapTextLines(ctx, trimmedText, maxTextWidth);
    const lineHeight = fontSize * 1.28;
    const totalHeight = lines.length * lineHeight;

    const yPercent = computeTextVerticalPercent(positionId, verticalOffset);
    const centerY = (CANVAS_HEIGHT * yPercent) / 100;
    const firstLineY = centerY - totalHeight / 2 + lineHeight / 2;

    if (textShadowEnabled) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = textColor;
      lines.forEach((line, index) => {
        ctx.fillText(line, CANVAS_WIDTH / 2, firstLineY + index * lineHeight);
      });
      ctx.restore();

      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 2;
    }

    ctx.fillStyle = textColor;
    lines.forEach((line, index) => {
      ctx.fillText(line, CANVAS_WIDTH / 2, firstLineY + index * lineHeight);
    });
  }

  if (verse) {
    drawQuranVerseOnCanvas(ctx, verse, quranStyle);
  }

  return canvas;
}

function drawRoundedRectPath(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, width, height, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
  }
  ctx.closePath();
}

function drawQuranVerseOnCanvas(ctx, verse, quranStyle) {
  const style = { ...DEFAULT_QURAN_STYLE, ...quranStyle };
  const fontPreset =
    QURAN_FONT_PRESETS.find((item) => item.id === style.fontId) ??
    QURAN_FONT_PRESETS[0];

  const scale = CANVAS_WIDTH / 390;
  const arabicPx = Math.round(style.fontSize * scale);
  const translitPx = Math.round(Math.max(11, style.fontSize * 0.56) * scale);
  const meaningPx = Math.round(Math.max(10.5, style.fontSize * 0.52) * scale);
  const refPx = Math.round(Math.max(10, style.fontSize * 0.48) * scale);

  const cardWidth = Math.round(CANVAS_WIDTH * 0.86);
  const cardX = Math.round((CANVAS_WIDTH - cardWidth) / 2);
  const padX = Math.round(24 * scale);
  const padY = Math.round(22 * scale);
  const innerWidth = cardWidth - padX * 2;

  ctx.save();
  ctx.font = `${fontPreset.fontStyle} ${fontPreset.fontWeight} ${arabicPx}px ${fontPreset.fontFamily}`;
  const arabicLines = wrapTextLines(ctx, verse.arabic || '', innerWidth);
  const arabicLineH = arabicPx * 1.62;

  ctx.font = `400 ${translitPx}px "Outfit", system-ui, sans-serif`;
  const translitLines = verse.transliteration
    ? wrapTextLines(ctx, verse.transliteration, innerWidth)
    : [];
  const translitLineH = translitPx * 1.4;

  ctx.font = `400 ${meaningPx}px "Outfit", system-ui, sans-serif`;
  const meaningLines = verse.translation
    ? wrapTextLines(ctx, verse.translation, innerWidth)
    : [];
  const meaningLineH = meaningPx * 1.38;

  const refHeight = verse.reference ? refPx * 1.5 : 0;
  const contentHeight =
    arabicLines.length * arabicLineH +
    (translitLines.length > 0 ? 12 * scale + translitLines.length * translitLineH : 0) +
    (meaningLines.length > 0 ? 8 * scale + meaningLines.length * meaningLineH : 0) +
    (refHeight > 0 ? 14 * scale + refHeight : 0);

  const cardHeight = Math.round(contentHeight + padY * 2);
  const yPercent = computeQuranYPercent(style.positionId, style.verticalOffset);
  const centerY = (CANVAS_HEIGHT * yPercent) / 100;
  const cardTop = Math.round(
    Math.min(CANVAS_HEIGHT - cardHeight - 80, Math.max(80, centerY - cardHeight / 2))
  );

  if (style.showScrim) {
    ctx.save();
    drawRoundedRectPath(ctx, cardX, cardTop, cardWidth, cardHeight, Math.round(20 * scale));
    ctx.fillStyle = 'rgba(17, 19, 23, 0.9)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(63, 63, 70, 0.9)';
    ctx.stroke();
    ctx.restore();
  }

  const align = style.alignment === 'left' || style.alignment === 'right' ? style.alignment : 'center';
  const textX =
    align === 'left'
      ? cardX + padX
      : align === 'right'
        ? cardX + cardWidth - padX
        : CANVAS_WIDTH / 2;

  const isDarkText = style.textColor.toLowerCase() === '#18181b';
  const translitColor = isDarkText ? 'rgba(24, 24, 27, 0.9)' : '#f4f4f5';
  const meaningColor = isDarkText ? 'rgba(24, 24, 27, 0.78)' : '#d4d4d8';
  const refColor = isDarkText ? '#065f46' : '#6ee7b7';

  if (style.textShadow) {
    ctx.shadowColor = isDarkText ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = Math.round(10 * scale);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.round(2 * scale);
  }

  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  let cursorY = cardTop + padY + arabicLineH / 2;
  ctx.font = `${fontPreset.fontStyle} ${fontPreset.fontWeight} ${arabicPx}px ${fontPreset.fontFamily}`;
  ctx.fillStyle = style.textColor;
  arabicLines.forEach((line) => {
    ctx.fillText(line, textX, cursorY);
    cursorY += arabicLineH;
  });

  if (translitLines.length > 0) {
    cursorY += 12 * scale - arabicLineH / 2 + translitLineH / 2;
    ctx.font = `400 ${translitPx}px "Outfit", system-ui, sans-serif`;
    ctx.fillStyle = translitColor;
    translitLines.forEach((line) => {
      ctx.fillText(line, textX, cursorY);
      cursorY += translitLineH;
    });
  }

  if (meaningLines.length > 0) {
    const prevHalfH = translitLines.length > 0 ? translitLineH / 2 : arabicLineH / 2;
    cursorY += 8 * scale - prevHalfH + meaningLineH / 2;
    ctx.font = `400 ${meaningPx}px "Outfit", system-ui, sans-serif`;
    ctx.fillStyle = meaningColor;
    meaningLines.forEach((line) => {
      ctx.fillText(line, textX, cursorY);
      cursorY += meaningLineH;
    });
  }

  if (verse.reference) {
    const prevHalfH =
      meaningLines.length > 0
        ? meaningLineH / 2
        : translitLines.length > 0
          ? translitLineH / 2
          : arabicLineH / 2;
    cursorY += 14 * scale - prevHalfH + refHeight / 2;
    ctx.font = `600 ${refPx}px "Outfit", system-ui, sans-serif`;
    ctx.fillStyle = refColor;
    ctx.fillText(verse.reference, textX, cursorY);
  }

  ctx.restore();
}

/**
 * Renders the cropped photo and styled custom text onto a 1080x2400 offscreen canvas
 * and returns a base64 JPEG data URL.
 */
export async function renderCustomWallpaperToBase64({
  imageSrc,
  text,
  fontId,
  textColor,
  fontSize,
  positionId,
  verticalOffset,
  textShadowEnabled,
}) {
  if (!imageSrc) {
    throw new Error('Please choose a photo first');
  }

  const canvas = await createComposedWallpaperCanvas({
    imageSrc,
    customQuote: {
      text,
      fontId,
      textColor,
      fontSize,
      positionId,
      verticalOffset,
      textShadowEnabled,
    },
  });

  return canvas.toDataURL('image/jpeg', 0.94);
}

function canvasToJpegBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Could not export wallpaper image'));
        }
      },
      'image/jpeg',
      0.94
    );
  });
}

function formatBrowserApplyMessage(method, target) {
  const scopeLabel = target === 'both' ? 'Home and Lock Screen' : 'Lock Screen';
  if (method === 'shared') {
    return `Choose Set Wallpaper in the menu to apply to ${scopeLabel}.`;
  }
  return `Wallpaper saved. Open it in Gallery or Photos to set as ${scopeLabel}.`;
}

/**
 * Exports the wallpaper with the active Quran verse card for installed PWAs / browsers,
 * opening the OS share sheet (where Android/iOS offer "Set wallpaper") or downloading it.
 */
export async function applyWallpaperInBrowser({
  imageSrc,
  customQuote = null,
  verse = null,
  quranStyle = null,
  target = 'lock',
}) {
  const canvas = await createComposedWallpaperCanvas({
    imageSrc,
    customQuote,
    verse,
    quranStyle,
  });

  const blob = await canvasToJpegBlob(canvas);
  const filename = `sabeellock-${target === 'both' ? 'home-lock' : 'lockscreen'}.jpg`;
  const file = new File([blob], filename, { type: 'image/jpeg' });

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const canShareFiles =
      typeof navigator.canShare === 'function' ? navigator.canShare({ files: [file] }) : true;
    if (canShareFiles) {
      try {
        await navigator.share({
          files: [file],
          title: 'SabeelLock Wallpaper',
        });
        return { method: 'shared', toastMessage: formatBrowserApplyMessage('shared', target) };
      } catch (error) {
        if (error?.name === 'AbortError') {
          return { method: 'cancelled', toastMessage: '' };
        }
        // Fall through to direct download when share sheet is unsupported
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return { method: 'downloaded', toastMessage: formatBrowserApplyMessage('downloaded', target) };
}
