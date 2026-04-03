'use client';

import { useState } from 'react';
import { ColorWheel } from './ColorWheel';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { getRecommendedColors, RecommendedColor, getRandomColor } from '@/lib/colorUtils';
import { Shuffle, Palette, Sparkles } from 'lucide-react';

type SelectionMode = 'free' | 'recommended';

interface ColorPickerProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

const harmonyOptions = [
  { value: 'complementary', label: '互补色' },
  { value: 'splitComplementary', label: '分离互补色' },
  { value: 'analogous', label: '类似色' },
  { value: 'triadic', label: '三角色' }
] as const;

type HarmonyType = typeof harmonyOptions[number]['value'];

export function ColorPicker({ colors, onChange }: ColorPickerProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [primaryColor, setPrimaryColor] = useState(colors[0] || '#5135FF');
  const [selectedHarmony, setSelectedHarmony] = useState<HarmonyType>('complementary');

  const color1 = colors[0] || '#5135FF';
  const color2 = colors[1] || '#FF5828';

  const updateColors = (newColor1: string, newColor2: string) => {
    const newColors = [...colors];
    newColors[0] = newColor1;
    newColors[1] = newColor2;
    onChange(newColors);
  };

  const handleWheelChange = (newColor1: string, newColor2: string) => {
    updateColors(newColor1, newColor2);
    setPrimaryColor(newColor1);
  };

  const handlePrimaryColorChange = (color: string) => {
    setPrimaryColor(color);
    const recommendations = getRecommendedColors(color);
    const harmonyRec = recommendations.find(r => r.type === selectedHarmony);
    if (harmonyRec) {
      updateColors(color, harmonyRec.hex);
    }
  };

  const handleHarmonyChange = (harmony: HarmonyType) => {
    setSelectedHarmony(harmony);
    const recommendations = getRecommendedColors(primaryColor);
    const harmonyRec = recommendations.find(r => r.type === harmony);
    if (harmonyRec) {
      updateColors(primaryColor, harmonyRec.hex);
    }
  };

  const handleRecommendSelect = (rec: RecommendedColor) => {
    updateColors(primaryColor, rec.hex);
  };

  const recommendedColors = getRecommendedColors(primaryColor);

  const handleRandomize = () => {
    const random1 = getRandomColor();
    const random2 = getRandomColor();
    updateColors(random1, random2);
    setPrimaryColor(random1);
  };

  const handleColorInputChange = (index: number, value: string) => {
    const newColors = [...colors];
    newColors[index] = value;
    onChange(newColors);
    if (index === 0) {
      setPrimaryColor(value);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex bg-muted rounded-lg p-1">
          <Button
            variant={mode === 'free' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('free')}
            className="flex items-center gap-2"
          >
            <Palette className="w-4 h-4" />
            自由选择
          </Button>
          <Button
            variant={mode === 'recommended' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('recommended')}
            className="flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            推荐选择
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRandomize}
          className="flex items-center gap-2"
        >
          <Shuffle className="w-4 h-4" />
          随机
        </Button>
      </div>

      {mode === 'free' && (
        <div className="space-y-4">
          <div className="bg-card rounded-xl p-4 border border-border">
            <ColorWheel
              color1={color1}
              color2={color2}
              onChange={handleWheelChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">颜色 1</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color1}
                  onChange={(e) => handleColorInputChange(0, e.target.value)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color1.toUpperCase()}
                  onChange={(e) => handleColorInputChange(0, e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">颜色 2</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color2}
                  onChange={(e) => handleColorInputChange(1, e.target.value)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color2.toUpperCase()}
                  onChange={(e) => handleColorInputChange(1, e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === 'recommended' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">选择主颜色</label>
            <div className="flex gap-2">
              <Input
                type="color"
                value={primaryColor}
                onChange={(e) => handlePrimaryColorChange(e.target.value)}
                className="w-12 h-10 p-1"
              />
              <Input
                type="text"
                value={primaryColor.toUpperCase()}
                onChange={(e) => handlePrimaryColorChange(e.target.value)}
                className="font-mono"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">色彩协调类型</label>
            <div className="grid grid-cols-2 gap-2">
              {harmonyOptions.map((harmony) => (
                <Button
                  key={harmony.value}
                  variant={selectedHarmony === harmony.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleHarmonyChange(harmony.value)}
                >
                  {harmony.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">推荐配色</label>
            <div className="grid grid-cols-3 gap-3">
              {recommendedColors.map((rec, index) => (
                <button
                  key={index}
                  onClick={() => handleRecommendSelect(rec)}
                  className={`group relative overflow-hidden rounded-lg aspect-square border-2 transition-all ${
                    colors[1] === rec.hex
                      ? 'border-primary shadow-md'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: rec.hex }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-2">
                    <span className="text-xs text-white font-medium block drop-shadow-sm">
                      {rec.name}
                    </span>
                    <span className="text-[10px] text-white/80 font-mono block">
                      {rec.hex.toUpperCase()}
                    </span>
                  </div>
                  {colors[1] === rec.hex && (
                    <div className="absolute top-2 right-2">
                      <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-muted/50 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Palette className="w-4 h-4" />
              <span>当前配色</span>
            </div>
            <div className="flex gap-2">
              <div
                className="flex-1 h-12 rounded-lg border border-border"
                style={{ backgroundColor: color1 }}
              />
              <div className="flex items-center text-muted-foreground">
                <span className="text-lg">→</span>
              </div>
              <div
                className="flex-1 h-12 rounded-lg border border-border"
                style={{ backgroundColor: color2 }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
