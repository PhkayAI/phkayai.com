import { createParticleCloud, type ParticleCloud } from './hero-star-cloud';

// Footer lockup layout (in em). The 3D mark sits in the left padding of the
// wordmark stage and slightly overlaps the text so both are one particle cloud
// and always float, drag and react to the pointer together.
const LOGO_ADVANCE_EM = 0.82;
const LOGO_SIZE_EM = 0.74;
const LOGO_DROP_EM = 0.05;
const LOGO_COUNT = 8000;

// Sample the same text and font as the visible HTML fallback.
// Coordinates are normalized to the line height, so resizing needs no resampling.
export function createWordmarkCloud(stage: HTMLElement): ParticleCloud | null {
  const label = stage.querySelector('span');
  if (!label) return null;

  const box = stage.getBoundingClientRect();
  if (!box.height) return null;
  const em = Math.round(Math.min(340, Math.max(144, box.height * window.devicePixelRatio)));
  const scale = em / box.height;
  const bitmap = document.createElement('canvas');
  const labelBox = label.getBoundingClientRect();
  bitmap.width = Math.ceil(labelBox.width * scale);
  bitmap.height = Math.ceil(labelBox.height * scale);
  const { width, height } = bitmap;
  const ctx = bitmap.getContext('2d');
  if (!ctx) return null;

  const style = getComputedStyle(label);
  ctx.font = `${style.fontWeight} ${em}px ${style.fontFamily}`;
  ctx.letterSpacing = `${parseFloat(style.letterSpacing) * scale}px`;
  const text = label.textContent ?? '';
  const metrics = ctx.measureText(text);
  const baseline = (em + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
  const gradient = ctx.createLinearGradient(0, 0, width, em);
  gradient.addColorStop(0, '#ff9564');
  gradient.addColorStop(0.26, '#ffda82');
  gradient.addColorStop(0.47, '#fff');
  gradient.addColorStop(0.66, '#a8f4ff');
  gradient.addColorStop(0.92, '#54b4ff');
  ctx.fillStyle = gradient;
  // Constrain the width on browsers without canvas letter spacing support.
  ctx.fillText(text, 0, baseline, (labelBox.width - parseFloat(style.paddingRight)) * scale);

  const pixels = ctx.getImageData(0, 0, width, height).data;
  const samples: number[] = [];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const index = (y * width + x) * 4;
      if (pixels[index + 3] > 128) samples.push(index);
    }
  }
  const count = samples.length;
  if (!count) return null;
  const home = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const alphas = new Float32Array(count);
  const seeds = new Float32Array(count);
  const unit = 4 / em;
  for (let i = 0; i < count; i++) {
    const index = samples[i];
    const pixel = index / 4;
    const offset = i * 3;
    home[offset] = (pixel % width + Math.random() * 2 - width / 2) * unit;
    home[offset + 1] = (em / 2 - Math.floor(pixel / width) - Math.random() * 2) * unit;
    home[offset + 2] = (Math.random() - 0.5) * 0.32;
    const light = 0.90 + Math.random() * 0.3;
    for (let c = 0; c < 3; c++) colors[offset + c] = pixels[index + c] * light / 255;
    sizes[i] = (2.2 + Math.random() * 3) * unit;
    alphas[i] = 0.85 + Math.random() * 0.25;
    seeds[i] = Math.random();
    if (seeds[i] < 0.08) {
      // A sparse halo and occasional bright sparks, like the hero's star.
      home[offset] += (Math.random() - 0.5) * 0.72;
      home[offset + 1] += (Math.random() - 0.5) * 0.72;
      sizes[i] *= 0.6;
      alphas[i] *= 0.62;
    } else if (seeds[i] > 0.98) {
      colors.fill(1, offset, offset + 3);
      sizes[i] *= 1.45;
    }
  }

  // Lay out the single merged cloud in stage-centered world units (1em = 4).
  const textHalfWidth = width * unit / 2;
  const textShift = LOGO_ADVANCE_EM * 2;
  const logo = createParticleCloud(LOGO_COUNT);
  const logoRadius = LOGO_SIZE_EM * 2;
  const logoScale = logoRadius / logo.fitRadius;
  const logoCenterX = -textHalfWidth - LOGO_ADVANCE_EM * 2 + logoRadius;
  const logoCenterY = -LOGO_DROP_EM * 4;
  const total = count + logo.count;

  const mergedHome = new Float32Array(total * 3);
  const mergedColors = new Float32Array(total * 3);
  const mergedSizes = new Float32Array(total);
  const mergedAlphas = new Float32Array(total);
  const mergedSeeds = new Float32Array(total);

  for (let i = 0; i < count; i++) {
    const o = i * 3;
    mergedHome[o] = home[o] + textShift;
    mergedHome[o + 1] = home[o + 1];
    mergedHome[o + 2] = home[o + 2];
    mergedColors[o] = colors[o];
    mergedColors[o + 1] = colors[o + 1];
    mergedColors[o + 2] = colors[o + 2];
    mergedSizes[i] = sizes[i];
    mergedAlphas[i] = alphas[i];
    mergedSeeds[i] = seeds[i];
  }
  for (let j = 0; j < logo.count; j++) {
    const i = count + j;
    const s = j * 3;
    const o = i * 3;
    mergedHome[o] = logoCenterX + logo.home[s] * logoScale;
    mergedHome[o + 1] = logoCenterY + logo.home[s + 1] * logoScale;
    // Keep the mark's depth layers pronounced so it still reads as 3D under the wordmark lens.
    mergedHome[o + 2] = logo.home[s + 2] * logoScale * 1.6;
    mergedColors[o] = logo.colors[s];
    mergedColors[o + 1] = logo.colors[s + 1];
    mergedColors[o + 2] = logo.colors[s + 2];
    mergedSizes[i] = logo.sizes[j] * logoScale * 1.15;
    mergedAlphas[i] = logo.alphas[j];
    mergedSeeds[i] = logo.seeds[j];
  }

  return {
    home: mergedHome,
    pos: mergedHome.slice(),
    vel: new Float32Array(total * 3),
    colors: mergedColors,
    sizes: mergedSizes,
    alphas: mergedAlphas,
    seeds: mergedSeeds,
    count: total,
    fitRadius: textHalfWidth + LOGO_ADVANCE_EM * 2,
  };
}
