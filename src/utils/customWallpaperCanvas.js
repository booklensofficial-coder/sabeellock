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

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const img = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }

  // Center-crop (object-cover) source photo into 1080x2400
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

  const trimmedText = text.trim();
  if (trimmedText) {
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
      // Soft wide contrast glow first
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

      // Tight crisp edge shadow for bright backgrounds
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

  return canvas.toDataURL('image/jpeg', 0.94);
}
