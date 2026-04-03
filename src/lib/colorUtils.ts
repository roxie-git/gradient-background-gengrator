export interface HSLColor {
  h: number;
  s: number;
  l: number;
}

export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

export type HarmonyType = 'complementary' | 'splitComplementary' | 'analogous' | 'triadic' | 'tetradic';

export interface RecommendedColor {
  hex: string;
  type: HarmonyType;
  name: string;
}

export function hexToRgb(hex: string): RGBColor {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

export function rgbToHex(rgb: RGBColor): string {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

export function rgbToHsl(rgb: RGBColor): HSLColor {
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return {
    h: h * 360,
    s: s * 100,
    l: l * 100
  };
}

export function hslToRgb(hsl: HSLColor): RGBColor {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

export function hexToHsl(hex: string): HSLColor {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: HSLColor): string {
  return rgbToHex(hslToRgb(hsl));
}

export function normalizeHue(hue: number): number {
  hue = hue % 360;
  if (hue < 0) hue += 360;
  return hue;
}

function offsetHue(hsl: HSLColor, offset: number): HSLColor {
  return {
    h: normalizeHue(hsl.h + offset),
    s: hsl.s,
    l: hsl.l
  };
}

export function getComplementary(hsl: HSLColor): HSLColor {
  return offsetHue(hsl, 180);
}

export function getSplitComplementary(hsl: HSLColor): [HSLColor, HSLColor] {
  return [offsetHue(hsl, 150), offsetHue(hsl, 210)];
}

export function getAnalogous(hsl: HSLColor): [HSLColor, HSLColor] {
  return [offsetHue(hsl, -30), offsetHue(hsl, 30)];
}

export function getTriadic(hsl: HSLColor): [HSLColor, HSLColor] {
  return [offsetHue(hsl, 120), offsetHue(hsl, 240)];
}

export function getRecommendedColors(hexColor: string): RecommendedColor[] {
  const hsl = hexToHsl(hexColor);
  const recommendations: RecommendedColor[] = [];

  const complementary = getComplementary(hsl);
  recommendations.push({
    hex: hslToHex(complementary),
    type: 'complementary',
    name: '互补色'
  });

  const [sc1, sc2] = getSplitComplementary(hsl);
  recommendations.push(
    { hex: hslToHex(sc1), type: 'splitComplementary', name: '分离互补色 1' },
    { hex: hslToHex(sc2), type: 'splitComplementary', name: '分离互补色 2' }
  );

  const [a1, a2] = getAnalogous(hsl);
  recommendations.push(
    { hex: hslToHex(a1), type: 'analogous', name: '类似色 1' },
    { hex: hslToHex(a2), type: 'analogous', name: '类似色 2' }
  );

  const [t1, t2] = getTriadic(hsl);
  recommendations.push(
    { hex: hslToHex(t1), type: 'triadic', name: '三角色 1' },
    { hex: hslToHex(t2), type: 'triadic', name: '三角色 2' }
  );

  return recommendations;
}

export function getRandomColor(): string {
  const letters = '0123456789ABCDEF';
  let color = '#';
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
}

export function isValidHexColor(color: string): boolean {
  return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
}
