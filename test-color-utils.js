/**
 * 色彩工具函数测试运行器
 * 使用方法: node test-color-utils.js
 */

// 模拟 TypeScript 类型和模块
const assert = require('assert');

// 色彩转换函数 (从 colorUtils.ts 复制)
function hexToRgb(hex) {
  const cleanHex = hex.replace('#', '');
  const bigint = parseInt(cleanHex, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  };
}

function rgbToHex(rgb) {
  const toHex = (n) => n.toString(16).padStart(2, '0');
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`;
}

function rgbToHsl(rgb) {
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

function hslToRgb(hsl) {
  const h = hsl.h / 360;
  const s = hsl.s / 100;
  const l = hsl.l / 100;

  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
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

function hexToHsl(hex) {
  return rgbToHsl(hexToRgb(hex));
}

function hslToHex(hsl) {
  return rgbToHex(hslToRgb(hsl));
}

// 和谐色彩函数
function getComplementaryColors(hex) {
  const hsl = hexToHsl(hex);
  const complementary = {
    ...hsl,
    h: (hsl.h + 180) % 360
  };
  return [hex, hslToHex(complementary)];
}

function getAnalogousColors(hex) {
  const hsl = hexToHsl(hex);
  const colors = [];
  for (let i = -1; i <= 1; i++) {
    const newHsl = {
      ...hsl,
      h: (hsl.h + i * 30 + 360) % 360
    };
    colors.push(hslToHex(newHsl));
  }
  return colors;
}

function getTriadicColors(hex) {
  const hsl = hexToHsl(hex);
  const colors = [];
  for (let i = 0; i < 3; i++) {
    const newHsl = {
      ...hsl,
      h: (hsl.h + i * 120) % 360
    };
    colors.push(hslToHex(newHsl));
  }
  return colors;
}

function getSplitComplementaryColors(hex) {
  const hsl = hexToHsl(hex);
  const colors = [hex];
  colors.push(hslToHex({ ...hsl, h: (hsl.h + 150) % 360 }));
  colors.push(hslToHex({ ...hsl, h: (hsl.h + 210) % 360 }));
  return colors;
}

function getTetradicColors(hex) {
  const hsl = hexToHsl(hex);
  const colors = [];
  for (let i = 0; i < 4; i++) {
    const newHsl = {
      ...hsl,
      h: (hsl.h + i * 90) % 360
    };
    colors.push(hslToHex(newHsl));
  }
  return colors;
}

function getMonochromaticColors(hex) {
  const hsl = hexToHsl(hex);
  const colors = [];
  const lightnessValues = [30, 50, 70, 90];
  for (const l of lightnessValues) {
    colors.push(hslToHex({ ...hsl, l }));
  }
  return colors;
}

function getAllHarmonySchemes(hex) {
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

function getLuminance(rgb) {
  const rsRGB = rgb.r / 255;
  const gsRGB = rgb.g / 255;
  const bsRGB = rgb.b / 255;

  const r = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const g = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const b = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastRatio(hex1, hex2) {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);

  const luminance1 = getLuminance(rgb1);
  const luminance2 = getLuminance(rgb2);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

function getRecommendedScheme(hex) {
  const schemes = getAllHarmonySchemes(hex);

  const scoredSchemes = schemes.map(scheme => {
    let score = 0;

    if (scheme.colors.length >= 2) {
      const contrast = getContrastRatio(scheme.colors[0], scheme.colors[1]);
      if (contrast >= 4.5 && contrast <= 7) {
        score += 30;
      } else if (contrast >= 3) {
        score += 20;
      } else {
        score += 10;
      }
    }

    score += scheme.colors.length * 5;

    switch (scheme.type) {
      case 'complementary':
        score += 15;
        break;
      case 'analogous':
        score += 20;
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

  scoredSchemes.sort((a, b) => b.score - a.score);
  return scoredSchemes[0];
}

// 测试工具函数
let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`✅ ${name}`);
    passed++;
  } catch (err) {
    console.error(`❌ ${name}`);
    console.error(`   ${err.message}`);
    failed++;
  }
}

function assertEqual(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`${message}\n   Expected: ${JSON.stringify(expected)}\n   Actual: ${JSON.stringify(actual)}`);
  }
}

function assertApproxEqual(actual, expected, tolerance, message) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`${message}\n   Expected: ${expected} (±${tolerance})\n   Actual: ${actual}`);
  }
}

function assertTrue(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

// 运行测试
console.log('\n🧪 开始运行色彩工具函数测试...\n');

console.log('\n📦 HEX/RGB 转换测试');
test('hexToRgb #FF0000', () => assertEqual(hexToRgb('#FF0000'), { r: 255, g: 0, b: 0 }));
test('hexToRgb #00FF00', () => assertEqual(hexToRgb('#00FF00'), { r: 0, g: 255, b: 0 }));
test('rgbToHex red', () => assertEqual(rgbToHex({ r: 255, g: 0, b: 0 }), '#ff0000'));

console.log('\n📦 RGB/HSL 转换测试');
test('rgbToHsl red hue', () => {
  const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
  assertApproxEqual(hsl.h, 0, 1, 'Hue should be 0');
  assertApproxEqual(hsl.s, 100, 1, 'Saturation should be 100');
  assertApproxEqual(hsl.l, 50, 1, 'Lightness should be 50');
});
test('rgbToHsl green hue', () => {
  const hsl = rgbToHsl({ r: 0, g: 255, b: 0 });
  assertApproxEqual(hsl.h, 120, 1, 'Hue should be 120');
});

console.log('\n📦 互补色测试');
test('complementary colors count', () => {
  const comp = getComplementaryColors('#FF0000');
  assertEqual(comp.length, 2, 'Should return 2 colors');
});
test('complementary of red is cyan', () => {
  const comp = getComplementaryColors('#FF0000');
  const cyanHsl = hexToHsl(comp[1]);
  assertApproxEqual(cyanHsl.h, 180, 10, 'Complementary of red should be cyan (~180°)');
});

console.log('\n📦 类似色测试');
test('analogous colors count', () => {
  const analog = getAnalogousColors('#FF0000');
  assertEqual(analog.length, 3, 'Should return 3 colors');
});

console.log('\n📦 三角色测试');
test('triadic colors count', () => {
  const triadic = getTriadicColors('#FF0000');
  assertEqual(triadic.length, 3, 'Should return 3 colors');
});
test('triadic colors are 120° apart', () => {
  const triadic = getTriadicColors('#FF0000');
  const hues = triadic.map(c => hexToHsl(c).h);
  const diff1 = Math.abs(hues[1] - hues[0]);
  const diff2 = Math.abs(hues[2] - hues[1]);
  assertTrue(diff1 >= 110 && diff1 <= 130, `First diff should be ~120, got ${diff1}`);
  assertTrue(diff2 >= 110 && diff2 <= 130, `Second diff should be ~120, got ${diff2}`);
});

console.log('\n📦 四角色测试');
test('tetradic colors count', () => {
  const tetradic = getTetradicColors('#FF0000');
  assertEqual(tetradic.length, 4, 'Should return 4 colors');
});

console.log('\n📦 单色系测试');
test('monochromatic colors count', () => {
  const mono = getMonochromaticColors('#FF0000');
  assertEqual(mono.length, 4, 'Should return 4 colors');
});
test('monochromatic same hue', () => {
  const mono = getMonochromaticColors('#FF0000');
  const hues = mono.map(c => hexToHsl(c).h);
  const allSame = hues.every(h => Math.abs(h - hues[0]) < 5);
  assertTrue(allSame, 'All monochromatic colors should have same hue');
});

console.log('\n📦 所有和谐方案测试');
test('all harmony schemes count', () => {
  const schemes = getAllHarmonySchemes('#FF0000');
  assertEqual(schemes.length, 6, 'Should return 6 schemes');
});

console.log('\n📦 对比度测试');
test('black vs white contrast', () => {
  const contrast = getContrastRatio('#000000', '#FFFFFF');
  assertApproxEqual(contrast, 21, 0.5, 'Black vs white contrast should be ~21:1');
});

console.log('\n📦 推荐方案测试');
test('recommended scheme has colors', () => {
  const rec = getRecommendedScheme('#FF0000');
  assertTrue(rec.colors.length >= 2, 'Should have at least 2 colors');
});
test('recommended scheme has properties', () => {
  const rec = getRecommendedScheme('#FF0000');
  assertTrue(typeof rec.score === 'number', 'Should have score');
  assertTrue(rec.description.length > 0, 'Should have description');
});

// 打印测试结果汇总
console.log('\n' + '='.repeat(50));
console.log(`📊 测试结果: ${passed} 通过, ${failed} 失败`);
console.log('='.repeat(50) + '\n');

if (failed === 0) {
  console.log('🎉 所有测试通过！色彩工具函数工作正常。\n');
  process.exit(0);
} else {
  console.log('⚠️ 部分测试失败，请检查实现。\n');
  process.exit(1);
}
