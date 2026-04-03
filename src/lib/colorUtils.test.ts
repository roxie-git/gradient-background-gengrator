/**
 * 色彩工具函数测试
 * 运行测试: npm test (需要先配置测试框架)
 * 或者使用 Node.js 直接运行: node --loader ts-node/esm src/lib/colorUtils.test.ts
 */

import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  getComplementaryColors,
  getAnalogousColors,
  getTriadicColors,
  getSplitComplementaryColors,
  getTetradicColors,
  getMonochromaticColors,
  getHarmonyColors,
  getAllHarmonySchemes,
  getContrastRatio,
  getRecommendedScheme,
  getColorFromWheel
} from './colorUtils';

// 简单的测试断言函数
function assertEqual<T>(actual: T, expected: T, message: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    console.error(`❌ FAIL: ${message}`);
    console.error(`   Expected: ${JSON.stringify(expected)}`);
    console.error(`   Actual: ${JSON.stringify(actual)}`);
    return false;
  }
  console.log(`✅ PASS: ${message}`);
  return true;
}

function assertTrue(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    return false;
  }
  console.log(`✅ PASS: ${message}`);
  return true;
}

function assertApproxEqual(actual: number, expected: number, tolerance: number, message: string) {
  if (Math.abs(actual - expected) > tolerance) {
    console.error(`❌ FAIL: ${message}`);
    console.error(`   Expected: ${expected} (±${tolerance})`);
    console.error(`   Actual: ${actual}`);
    return false;
  }
  console.log(`✅ PASS: ${message}`);
  return true;
}

// 运行所有测试
export function runColorUtilsTests(): boolean {
  console.log('\n🧪 开始运行色彩工具函数测试...\n');
  let passed = 0;
  let failed = 0;

  // 测试 HEX 和 RGB 转换
  console.log('\n📦 HEX/RGB 转换测试');
  if (assertEqual(hexToRgb('#FF0000'), { r: 255, g: 0, b: 0 }, 'hexToRgb #FF0000')) passed++; else failed++;
  if (assertEqual(hexToRgb('#00FF00'), { r: 0, g: 255, b: 0 }, 'hexToRgb #00FF00')) passed++; else failed++;
  if (assertEqual(hexToRgb('#0000FF'), { r: 0, g: 0, b: 255 }, 'hexToRgb #0000FF')) passed++; else failed++;
  if (assertEqual(rgbToHex({ r: 255, g: 0, b: 0 }), '#ff0000', 'rgbToHex red')) passed++; else failed++;
  if (assertEqual(rgbToHex({ r: 0, g: 255, b: 0 }), '#00ff00', 'rgbToHex green')) passed++; else failed++;

  // 测试 RGB 和 HSL 转换
  console.log('\n📦 RGB/HSL 转换测试');
  const redHsl = rgbToHsl({ r: 255, g: 0, b: 0 });
  if (assertApproxEqual(redHsl.h, 0, 1, 'rgbToHsl red hue')) passed++; else failed++;
  if (assertApproxEqual(redHsl.s, 100, 1, 'rgbToHsl red saturation')) passed++; else failed++;
  if (assertApproxEqual(redHsl.l, 50, 1, 'rgbToHsl red lightness')) passed++; else failed++;

  const greenHsl = rgbToHsl({ r: 0, g: 255, b: 0 });
  if (assertApproxEqual(greenHsl.h, 120, 1, 'rgbToHsl green hue')) passed++; else failed++;

  const blueHsl = rgbToHsl({ r: 0, g: 0, b: 255 });
  if (assertApproxEqual(blueHsl.h, 240, 1, 'rgbToHsl blue hue')) passed++; else failed++;

  // 测试 HSL 到 RGB 转换
  const redRgb = hslToRgb({ h: 0, s: 100, l: 50 });
  if (assertEqual(redRgb, { r: 255, g: 0, b: 0 }, 'hslToRgb red')) passed++; else failed++;

  const greenRgb = hslToRgb({ h: 120, s: 100, l: 50 });
  if (assertEqual(greenRgb, { r: 0, g: 255, b: 0 }, 'hslToRgb green')) passed++; else failed++;

  // 测试 HEX 和 HSL 转换
  console.log('\n📦 HEX/HSL 转换测试');
  if (assertEqual(hexToHsl('#FF0000'), { h: 0, s: 100, l: 50 }, 'hexToHsl red')) passed++; else failed++;
  if (assertEqual(hslToHex({ h: 0, s: 100, l: 50 }), '#ff0000', 'hslToHex red')) passed++; else failed++;
  if (assertEqual(hslToHex({ h: 120, s: 100, l: 50 }), '#00ff00', 'hslToHex green')) passed++; else failed++;

  // 测试互补色
  console.log('\n📦 互补色测试');
  const complementary = getComplementaryColors('#FF0000');
  if (assertEqual(complementary.length, 2, 'complementary returns 2 colors')) passed++; else failed++;
  if (assertEqual(complementary[0], '#ff0000', 'complementary first color is input')) passed++; else failed++;
  // 红色的互补色应该是青色 (约 180度)
  const cyanHsl = hexToHsl(complementary[1]);
  if (assertApproxEqual(cyanHsl.h, 180, 10, 'complementary of red is cyan (~180°)')) passed++; else failed++;

  // 测试类似色
  console.log('\n📦 类似色测试');
  const analogous = getAnalogousColors('#FF0000');
  if (assertEqual(analogous.length, 3, 'analogous returns 3 colors')) passed++; else failed++;
  // 类似色应该在红色附近
  analogous.forEach((color, i) => {
    const hsl = hexToHsl(color);
    const isNearRed = hsl.h < 60 || hsl.h > 300;
    if (assertTrue(isNearRed, `analogous color ${i} is near red (hue: ${hsl.h})`)) passed++; else failed++;
  });

  // 测试三角色
  console.log('\n📦 三角色测试');
  const triadic = getTriadicColors('#FF0000');
  if (assertEqual(triadic.length, 3, 'triadic returns 3 colors')) passed++; else failed++;
  // 三角色应该相隔 120度
  const triadicHues = triadic.map(c => hexToHsl(c).h);
  if (assertApproxEqual(Math.abs(triadicHues[1] - triadicHues[0]), 120, 10, 'triadic colors are 120° apart')) passed++; else failed++;
  if (assertApproxEqual(Math.abs(triadicHues[2] - triadicHues[1]), 120, 10, 'triadic colors are 120° apart (2)')) passed++; else failed++;

  // 测试分裂互补色
  console.log('\n📦 分裂互补色测试');
  const splitComp = getSplitComplementaryColors('#FF0000');
  if (assertEqual(splitComp.length, 3, 'split complementary returns 3 colors')) passed++; else failed++;
  if (assertEqual(splitComp[0], '#ff0000', 'split complementary first color is input')) passed++; else failed++;

  // 测试四角色
  console.log('\n📦 四角色测试');
  const tetradic = getTetradicColors('#FF0000');
  if (assertEqual(tetradic.length, 4, 'tetradic returns 4 colors')) passed++; else failed++;
  // 四角色应该相隔 90度
  const tetradicHues = tetradic.map(c => hexToHsl(c).h);
  if (assertApproxEqual(Math.abs(tetradicHues[1] - tetradicHues[0]), 90, 10, 'tetradic colors are 90° apart')) passed++; else failed++;

  // 测试单色系
  console.log('\n📦 单色系测试');
  const mono = getMonochromaticColors('#FF0000');
  if (assertEqual(mono.length, 4, 'monochromatic returns 4 colors')) passed++; else failed++;
  // 单色系应该有相同的色相
  const monoHues = mono.map(c => hexToHsl(c).h);
  const allSameHue = monoHues.every(h => Math.abs(h - monoHues[0]) < 5);
  if (assertTrue(allSameHue, 'monochromatic colors have same hue')) passed++; else failed++;
  // 但明度应该不同
  const monoLightness = mono.map(c => hexToHsl(c).l);
  const lightnessDiffers = new Set(monoLightness).size > 1;
  if (assertTrue(lightnessDiffers, 'monochromatic colors have different lightness')) passed++; else failed++;

  // 测试 getHarmonyColors
  console.log('\n📦 getHarmonyColors 综合测试');
  const compHarmony = getHarmonyColors('#FF0000', 'complementary');
  if (assertEqual(compHarmony.length, 2, 'getHarmonyColors complementary returns 2 colors')) passed++; else failed++;

  const analogousHarmony = getHarmonyColors('#FF0000', 'analogous');
  if (assertEqual(analogousHarmony.length, 3, 'getHarmonyColors analogous returns 3 colors')) passed++; else failed++;

  // 测试 getAllHarmonySchemes
  console.log('\n📦 getAllHarmonySchemes 测试');
  const allSchemes = getAllHarmonySchemes('#FF0000');
  if (assertEqual(allSchemes.length, 6, 'getAllHarmonySchemes returns 6 schemes')) passed++; else failed++;
  const schemeTypes = allSchemes.map(s => s.type);
  const expectedTypes = ['complementary', 'analogous', 'triadic', 'splitComplementary', 'tetradic', 'monochromatic'];
  if (assertEqual(schemeTypes.sort(), expectedTypes.sort(), 'all scheme types are present')) passed++; else failed++;

  // 测试对比度计算
  console.log('\n📦 对比度测试');
  const blackWhiteContrast = getContrastRatio('#000000', '#FFFFFF');
  if (assertApproxEqual(blackWhiteContrast, 21, 0.5, 'black vs white contrast is ~21:1')) passed++; else failed++;

  const redGreenContrast = getContrastRatio('#FF0000', '#00FF00');
  if (assertTrue(redGreenContrast > 2, 'red vs green has reasonable contrast')) passed++; else failed++;

  // 测试推荐方案
  console.log('\n📦 推荐方案测试');
  const recommended = getRecommendedScheme('#FF0000');
  if (assertTrue(recommended.colors.length >= 2, 'recommended scheme has at least 2 colors')) passed++; else failed++;
  if (assertTrue(recommended.score !== undefined, 'recommended scheme has a score')) passed++; else failed++;
  if (assertTrue(recommended.description.length > 0, 'recommended scheme has description')) passed++; else failed++;

  // 测试色轮颜色获取
  console.log('\n📦 色轮颜色测试');
  const wheelColor0 = getColorFromWheel(0, 50);
  const wheelColor0Hsl = hexToHsl(wheelColor0);
  if (assertApproxEqual(wheelColor0Hsl.h, 0, 1, 'wheel angle 0 gives red hue')) passed++; else failed++;

  const wheelColor120 = getColorFromWheel(120, 50);
  const wheelColor120Hsl = hexToHsl(wheelColor120);
  if (assertApproxEqual(wheelColor120Hsl.h, 120, 1, 'wheel angle 120 gives green hue')) passed++; else failed++;

  // 打印测试结果汇总
  console.log('\n' + '='.repeat(50));
  console.log(`📊 测试结果: ${passed} 通过, ${failed} 失败`);
  console.log('='.repeat(50) + '\n');

  return failed === 0;
}

// 如果直接运行此文件，执行测试
if (typeof window === 'undefined') {
  // Node.js 环境
  runColorUtilsTests();
}
