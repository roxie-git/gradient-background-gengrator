/**
 * 色彩工具函数 - 提供色彩转换、色彩理论算法等功能
 */

export interface HSL {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export interface RGB {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
}

/**
 * 将 HEX 颜色转换为 RGB
 */
export function hexToRgb(hex: string): RGB {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

/**
 * 将 RGB 颜色转换为 HEX
 */
export function rgbToHex(rgb: RGB): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

/**
 * 将 RGB 转换为 HSL
 */
export function rgbToHsl(rgb: RGB): HSL {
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
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将 HSL 转换为 RGB
 */
export function hslToRgb(hsl: HSL): RGB {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;

    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
}

/**
 * 将 HEX 转换为 HSL
 */
export function hexToHsl(hex: string): HSL {
  return rgbToHsl(hexToRgb(hex));
}

/**
 * 将 HSL 转换为 HEX
 */
export function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

/**
 * 色彩和谐模式类型
 */
export type HarmonyType = 'complementary' | 'analogous' | 'triadic' | 'splitComplementary' | 'tetradic' | 'monochromatic';

export interface HarmonyResult {
  type: HarmonyType;
  name: string;
  colors: string[];
  description: string;
  score?: number;
}

/**
 * 获取互补色 (Complementary) - 色轮上相对的颜色
 */
export function getComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  const complementary: HSL = {
    ...hsl,
    h: (hsl.h + 180) % 360
  };
  return [hex, hslToHex(complementary)];
}

/**
 * 获取类似色 (Analogous) - 色轮上相邻的颜色
 */
export function getAnalogousColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];

  // 主色及其左右各一个颜色（共3个）
  for (let i = -1; i <= 1; i++) {
    const newHsl: HSL = {
      ...hsl,
      h: (hsl.h + i * 30 + 360) % 360
    };
    colors.push(hslToHex(newHsl));
  }

  return colors;
}

/**
 * 获取三角色 (Triadic) - 色轮上等距的三种颜色
 */
export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];

  for (let i = 0; i < 3; i++) {
    const newHsl: HSL = {
      ...hsl,
      h: (hsl.h + i * 120) % 360
    };
    colors.push(hslToHex(newHsl));
  }

  return colors;
}

/**
 * 获取分裂互补色 (Split Complementary) - 一个颜色与其互补色两侧的颜色
 */
export function getSplitComplementaryColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [hex];

  // 互补色两侧的颜色
  colors.push(hslToHex({ ...hsl, h: (hsl.h + 150) % 360 }));
  colors.push(hslToHex({ ...hsl, h: (hsl.h + 210) % 360 }));

  return colors;
}

/**
 * 获取四角色 (Tetradic/Rectangle) - 色轮上形成矩形的四种颜色
 */
export function getTetradicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];

  for (let i = 0; i < 4; i++) {
    const newHsl: HSL = {
      ...hsl,
      h: (hsl.h + i * 90) % 360
    };
    colors.push(hslToHex(newHsl));
  }

  return colors;
}

/**
 * 获取单色系 (Monochromatic) - 同一色相的不同明度和饱和度
 */
export function getMonochromaticColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  const colors: string[] = [];

  // 生成不同明度的颜色
  const lightnessValues = [30, 50, 70, 90];
  for (const l of lightnessValues) {
    colors.push(hslToHex({ ...hsl, l }));
  }

  return colors;
}

/**
 * 根据类型获取和谐色彩
 */
export function getHarmonyColors(hex: string, type: HarmonyType): string[] {
  switch (type) {
    case 'complementary':
      return getComplementaryColors(hex);
    case 'analogous':
      return getAnalogousColors(hex);
    case 'triadic':
      return getTriadicColors(hex);
    case 'splitComplementary':
      return getSplitComplementaryColors(hex);
    case 'tetradic':
      return getTetradicColors(hex);
    case 'monochromatic':
      return getMonochromaticColors(hex);
    default:
      return [hex];
  }
}

/**
 * 获取所有和谐色彩方案
 */
export function getAllHarmonySchemes(hex: string): HarmonyResult[] {
  return [
    {
      type: 'complementary',
      name: '互补色',
      colors: getComplementaryColors(hex),
      description: '色轮上相对的颜色，产生强烈对比'
    },
    {
      type: 'analogous',
      name: '类似色',
      colors: getAnalogousColors(hex),
      description: '色轮上相邻的颜色，和谐统一'
    },
    {
      type: 'triadic',
      name: '三角色',
      colors: getTriadicColors(hex),
      description: '色轮上等距的三种颜色，平衡而丰富'
    },
    {
      type: 'splitComplementary',
      name: '分裂互补色',
      colors: getSplitComplementaryColors(hex),
      description: '一个颜色与其互补色两侧的颜色，对比但柔和'
    },
    {
      type: 'tetradic',
      name: '四角色',
      colors: getTetradicColors(hex),
      description: '色轮上形成矩形的四种颜色，丰富多彩'
    },
    {
      type: 'monochromatic',
      name: '单色系',
      colors: getMonochromaticColors(hex),
      description: '同一色相的不同明度，简洁优雅'
    }
  ];
}

/**
 * 计算两种颜色之间的对比度
 */
export function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);

  const luminance1 = getLuminance(rgb1);
  const luminance2 = getLuminance(rgb2);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * 计算颜色的亮度
 */
function getLuminance(rgb: RGB): number {
  const rsRGB = rgb.r / 255;
  const gsRGB = rgb.g / 255;
  const bsRGB = rgb.b / 255;

  const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * 根据主色推荐最佳色彩方案
 * 基于色彩对比度和和谐性进行评估
 */
export function getRecommendedScheme(hex: string): HarmonyResult {
  const schemes = getAllHarmonySchemes(hex);

  // 计算每个方案的得分
  const scoredSchemes = schemes.map(scheme => {
    let score = 0;

    // 评估对比度
    if (scheme.colors.length >= 2) {
      const contrast = getContrastRatio(scheme.colors[0], scheme.colors[1]);
      // 对比度在 4.5-7 之间得分最高（既不太弱也不太强的对比）
      if (contrast >= 4.5 && contrast <= 7) {
        score += 30;
      } else if (contrast >= 3) {
        score += 20;
      } else {
        score += 10;
      }
    }

    // 根据色彩数量给予基础分
    score += scheme.colors.length * 5;

    // 根据类型给予偏好分
    switch (scheme.type) {
      case 'complementary':
        score += 15; // 互补色对比强烈，适合渐变
        break;
      case 'analogous':
        score += 20; // 类似色和谐，渐变自然
        break;
      case 'triadic':
        score += 10;
        break;
      case 'splitComplementary':
        score += 18;
        break;
      case 'tetradic':
        score += 5;
        break;
      case 'monochromatic':
        score += 12;
        break;
    }

    return { ...scheme, score };
  });

  // 返回得分最高的方案
  scoredSchemes.sort((a, b) => b.score - a.score);
  return scoredSchemes[0];
}

/**
 * 在色轮上根据角度和半径计算颜色
 */
export function getColorFromWheel(angle: number, radius: number): string {
  // 角度转色相 (0-360)
  const hue = (angle + 360) % 360;
  // 半径转饱和度 (0-100)
  const saturation = Math.min(100, radius * 2);
  // 固定明度为 50%
  const lightness = 50;

  return hslToHex({ h: hue, s: saturation, l: lightness });
}
