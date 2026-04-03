import {
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  hslToRgb,
  hexToHsl,
  hslToHex,
  normalizeHue,
  getComplementary,
  getSplitComplementary,
  getAnalogous,
  getTriadic,
  getRecommendedColors,
  isValidHexColor,
  getRandomColor
} from './colorUtils';

function runTests() {
  console.log('🧪 Running Color Utils Tests...\n');
  let passed = 0;
  let failed = 0;

  function test(name: string, fn: () => boolean) {
    try {
      if (fn()) {
        console.log(`✅ ${name}`);
        passed++;
      } else {
        console.log(`❌ ${name}`);
        failed++;
      }
    } catch (e) {
      console.log(`❌ ${name} - Error:`, e);
      failed++;
    }
  }

  console.log('--- Color Conversion Tests ---');

  test('hexToRgb converts #FF0000 correctly', () => {
    const result = hexToRgb('#FF0000');
    return result.r === 255 && result.g === 0 && result.b === 0;
  });

  test('rgbToHex converts { r: 0, g: 255, b: 0 } correctly', () => {
    const result = rgbToHex({ r: 0, g: 255, b: 0 });
    return result.toLowerCase() === '#00ff00';
  });

  test('round-trip hex -> rgb -> hex works', () => {
    const original = '#123456';
    const rgb = hexToRgb(original);
    const result = rgbToHex(rgb);
    return result.toLowerCase() === original.toLowerCase();
  });

  test('rgbToHsl converts red correctly', () => {
    const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
    return Math.round(hsl.h) === 0 && Math.round(hsl.s) === 100 && Math.round(hsl.l) === 50;
  });

  test('hslToRgb converts back correctly', () => {
    const rgb = { r: 100, g: 150, b: 200 };
    const hsl = rgbToHsl(rgb);
    const result = hslToRgb(hsl);
    return Math.abs(result.r - rgb.r) <= 1 && 
           Math.abs(result.g - rgb.g) <= 1 && 
           Math.abs(result.b - rgb.b) <= 1;
  });

  test('round-trip hex -> hsl -> hex works', () => {
    const original = '#8B4513';
    const hsl = hexToHsl(original);
    const result = hslToHex(hsl);
    const rgb1 = hexToRgb(original);
    const rgb2 = hexToRgb(result);
    return Math.abs(rgb1.r - rgb2.r) <= 2 && 
           Math.abs(rgb1.g - rgb2.g) <= 2 && 
           Math.abs(rgb1.b - rgb2.b) <= 2;
  });

  console.log('\n--- Hue Normalization Tests ---');

  test('normalizeHue handles positive angles', () => {
    return normalizeHue(450) === 90;
  });

  test('normalizeHue handles negative angles', () => {
    return normalizeHue(-30) === 330;
  });

  test('normalizeHue leaves valid angles unchanged', () => {
    return normalizeHue(180) === 180;
  });

  console.log('\n--- Color Harmony Tests ---');

  test('getComplementary returns 180 degrees offset', () => {
    const hsl = { h: 0, s: 50, l: 50 };
    const result = getComplementary(hsl);
    return result.h === 180 && result.s === 50 && result.l === 50;
  });

  test('getSplitComplementary returns two colors', () => {
    const hsl = { h: 0, s: 50, l: 50 };
    const results = getSplitComplementary(hsl);
    return results.length === 2 && results[0].h === 150 && results[1].h === 210;
  });

  test('getAnalogous returns adjacent colors', () => {
    const hsl = { h: 0, s: 50, l: 50 };
    const results = getAnalogous(hsl);
    return results.length === 2 && results[0].h === 330 && results[1].h === 30;
  });

  test('getTriadic returns three colors at 120 degrees', () => {
    const hsl = { h: 0, s: 50, l: 50 };
    const results = getTriadic(hsl);
    return results.length === 2 && results[0].h === 120 && results[1].h === 240;
  });

  console.log('\n--- Recommendation Tests ---');

  test('getRecommendedColors returns multiple recommendations', () => {
    const recommendations = getRecommendedColors('#FF0000');
    return recommendations.length >= 7;
  });

  test('getRecommendedColors contains complementary', () => {
    const recommendations = getRecommendedColors('#FF0000');
    return recommendations.some(r => r.type === 'complementary');
  });

  test('getRecommendedColors contains analogous', () => {
    const recommendations = getRecommendedColors('#FF0000');
    return recommendations.some(r => r.type === 'analogous');
  });

  test('getRecommendedColors contains triadic', () => {
    const recommendations = getRecommendedColors('#FF0000');
    return recommendations.some(r => r.type === 'triadic');
  });

  console.log('\n--- Utility Tests ---');

  test('isValidHexColor validates correct hex', () => {
    return isValidHexColor('#FF0000') && isValidHexColor('#ff0000') && isValidHexColor('#F00');
  });

  test('isValidHexColor rejects invalid hex', () => {
    return !isValidHexColor('FF0000') && !isValidHexColor('#FF00') && !isValidHexColor('#GGGGGG');
  });

  test('getRandomColor returns valid hex color', () => {
    const color = getRandomColor();
    return color.startsWith('#') && isValidHexColor(color);
  });

  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed`);

  return { passed, failed };
}

if (typeof window === 'undefined') {
  runTests();
}

export { runTests };
