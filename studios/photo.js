import { masks } from './masks.js?v=1';

const maskCache = new Map();
const rgb = (hex) => hex.match(/\w\w/g).map((value) => parseInt(value, 16));
const clamp = (value) => Math.max(0, Math.min(255, value));

function maskFor(name, region, width, height) {
  const shape = masks[name];
  const paths = shape?.[region];
  if (!paths?.length) return null;
  const key = name + ':' + region + ':' + width;
  if (maskCache.has(key)) return maskCache.get(key);
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  const context = surface.getContext('2d', { willReadFrequently: true });
  const sx = width / shape.width;
  const sy = height / shape.height;
  context.setTransform(sx, 0, 0, sy, 0, 0);
  context.filter = 'blur(' + (region === 'cheek' ? 8 * sx : region === 'eye' ? 1.8 * sx : .45 * sx) + 'px)';
  for (const data of paths) context.fill(new Path2D(data));
  const alpha = context.getImageData(0, 0, width, height).data;
  const decoration = region === 'nail' && shape.tip?.length ? new Uint8Array(width * height) : null;
  if (decoration) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, width, height);
    context.setTransform(sx, 0, 0, sy, 0, 0);
    context.strokeStyle = '#fff';
    context.lineWidth = 2.4;
    for (const data of shape.tip) context.stroke(new Path2D(data));
    const accent = context.getImageData(0, 0, width, height).data;
    for (let i = 0; i < decoration.length; i++) decoration[i] = Math.min(alpha[i * 4 + 3], accent[i * 4 + 3]);
  }
  const pixels = [];
  for (let offset = 0; offset < alpha.length; offset += 4) {
    if (alpha[offset + 3] > 4) pixels.push(offset);
  }
  const result = { alpha, pixels, decoration };
  maskCache.set(key, result);
  return result;
}

export function paintLook(canvas, photo, name, effects) {
  const scale = Math.min(1, 960 / Math.max(photo.naturalWidth, photo.naturalHeight));
  const width = Math.round(photo.naturalWidth * scale);
  const height = Math.round(photo.naturalHeight * scale);
  if (!width || !height) return false;
  const passes = effects.filter(({ color, finish, decoration }) =>
    color || ['Mate', 'Cetim', 'Cromado'].includes(finish) ||
    (finish === 'Brilhante' && effects.length > 1) || decoration === 'Ponta dourada'
  ).map((effect) => ({ ...effect, mask: maskFor(name, effect.region, width, height) })).filter(({ mask }) => mask);
  if (!passes.length) return false;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(photo, 0, 0, width, height);
  const data = context.getImageData(0, 0, width, height);
  for (const { region, color, strength, finish, decoration, mask } of passes) {
    const target = color ? rgb(color) : null;
    const targetLuma = target ? target[0] * .2126 + target[1] * .7152 + target[2] * .0722 : 0;
    for (const offset of mask.pixels) {
      const px = data.data;
      const luma = px[offset] * .2126 + px[offset + 1] * .7152 + px[offset + 2] * .0722;
      const opacity = mask.alpha[offset + 3] / 255;
      const paint = opacity * strength;
      const shine = Math.max(0, luma - 115);
      for (let channel = 0; channel < 3; channel++) {
        const original = px[offset + channel];
        let value = original;
        if (target) {
          const next = region === 'nail'
            ? target[channel] + (luma - 118) * .8
            : luma + (target[channel] - targetLuma) * .91 + (region === 'lip' ? (targetLuma - 95) * .34 : 0);
          value += (clamp(next) - value) * paint;
        }
        if (finish === 'Mate') value -= shine * .32 * paint;
        if (finish === 'Cetim') value += shine * .08 * paint;
        if (finish === 'Brilhante') value += shine * .27 * paint;
        if (finish === 'Cromado') value += (luma - 112) * .49 * paint + 16 * paint;
        const tip = decoration === 'Ponta dourada' ? (mask.decoration?.[offset / 4] || 0) / 255 : 0;
        if (tip) value += ([212, 171, 104][channel] - value) * tip * .86;
        px[offset + channel] = clamp(value);
      }
    }
  }
  context.putImageData(data, 0, 0);
  return true;
}
