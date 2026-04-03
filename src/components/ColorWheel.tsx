'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { hslToHex, getRecommendedScheme, getAllHarmonySchemes, HarmonyResult, HarmonyType } from '@/lib/colorUtils';
import { Sparkles, MousePointer2, Wand2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ColorWheelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  maxColors?: number;
}

type SelectionMode = 'free' | 'recommend';

interface ColorPosition {
  hue: number;      // 0-360
  saturation: number; // 0-100
}

export function ColorWheel({ colors, onColorsChange, maxColors = 8 }: ColorWheelProps) {
  const [mode, setMode] = useState<SelectionMode>('free');
  const [pos1, setPos1] = useState<ColorPosition>({ hue: 0, saturation: 100 });
  const [pos2, setPos2] = useState<ColorPosition>({ hue: 180, saturation: 100 });
  const [isDragging1, setIsDragging1] = useState(false);
  const [isDragging2, setIsDragging2] = useState(false);
  const [recommendedScheme, setRecommendedScheme] = useState<HarmonyResult | null>(null);
  const [selectedHarmonyType, setSelectedHarmonyType] = useState<HarmonyType | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const wheelSize = 280;
  const centerRef = useRef(wheelSize / 2);
  const wheelRadiusRef = useRef(wheelSize / 2 - 20);
  const center = centerRef.current;
  const wheelRadius = wheelRadiusRef.current;

  // 绘制色轮
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerValue = centerRef.current;
    const wheelRadiusValue = wheelRadiusRef.current;

    // 清空画布
    ctx.clearRect(0, 0, wheelSize, wheelSize);

    // 绘制色轮 - 每个角度一个扇形
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = ((angle - 90) * Math.PI) / 180;
      const endAngle = ((angle - 89) * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(centerValue, centerValue);
      ctx.arc(centerValue, centerValue, wheelRadiusValue, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = `hsl(${angle}, 100%, 50%)`;
      ctx.fill();
    }

    // 绘制内圆（白色到透明的渐变）- 实现饱和度变化
    const gradient = ctx.createRadialGradient(centerValue, centerValue, 0, centerValue, centerValue, wheelRadiusValue);
    gradient.addColorStop(0, 'white');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerValue, centerValue, wheelRadiusValue, 0, Math.PI * 2);
    ctx.fill();
  }, [wheelSize]);

  // 从鼠标位置计算色相和饱和度
  const getColorFromPosition = useCallback((clientX: number, clientY: number): ColorPosition => {
    if (!wheelRef.current) return { hue: 0, saturation: 100 };

    const rect = wheelRef.current.getBoundingClientRect();
    const centerValue = centerRef.current;
    const wheelRadiusValue = wheelRadiusRef.current;

    // 计算相对于中心的坐标
    const x = clientX - rect.left - centerValue;
    const y = clientY - rect.top - centerValue;

    // 计算角度（色相）
    let hue = Math.atan2(y, x) * (180 / Math.PI) + 90;
    if (hue < 0) hue += 360;

    // 计算距离中心的距离（饱和度）
    const distance = Math.sqrt(x * x + y * y);
    // 距离中心越近，饱和度越低；越靠边缘，饱和度越高
    const saturation = Math.min(100, (distance / wheelRadiusValue) * 100);

    return { hue: Math.round(hue), saturation: Math.round(saturation) };
  }, []);

  // 从色相和饱和度计算屏幕位置
  const getPositionFromColor = (colorPos: ColorPosition) => {
    const radian = ((colorPos.hue - 90) * Math.PI) / 180;
    const radius = (colorPos.saturation / 100) * wheelRadius;
    return {
      x: center + radius * Math.cos(radian),
      y: center + radius * Math.sin(radian)
    };
  };

  // 防抖定时器引用
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const pendingColorsRef = useRef<ColorPosition | null>(null);

  // 实际更新颜色的函数（带防抖）
  const commitColorUpdate = useCallback((p1: ColorPosition, p2: ColorPosition) => {
    const color1 = hslToHex({ h: p1.hue, s: p1.saturation, l: 50 });
    const color2 = hslToHex({ h: p2.hue, s: p2.saturation, l: 50 });
    onColorsChange([color1, color2]);
  }, [onColorsChange]);

  // 防抖更新颜色
  const debouncedUpdateColors = useCallback((p1: ColorPosition, p2: ColorPosition) => {
    // 清除之前的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // 保存待更新的位置
    pendingColorsRef.current = { ...p1 };

    // 设置新的定时器，100ms 后更新
    debounceTimerRef.current = setTimeout(() => {
      commitColorUpdate(p1, p2);
      debounceTimerRef.current = null;
      pendingColorsRef.current = null;
    }, 100);
  }, [commitColorUpdate]);

  // 拖拽结束时立即更新（如果有待更新的颜色）
  const flushPendingUpdate = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (pendingColorsRef.current) {
      commitColorUpdate(pendingColorsRef.current, pos2);
      pendingColorsRef.current = null;
    }
  }, [commitColorUpdate, pos2]);

  // 处理鼠标/触摸事件
  const handleStart1 = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDragging1(true);
  }, []);

  const handleStart2 = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDragging2(true);
  }, []);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (isDragging1) {
      const newPos = getColorFromPosition(clientX, clientY);
      setPos1(newPos);
      debouncedUpdateColors(newPos, pos2);
    } else if (isDragging2) {
      const newPos = getColorFromPosition(clientX, clientY);
      setPos2(newPos);
      debouncedUpdateColors(pos1, newPos);
    }
  }, [isDragging1, isDragging2, pos1, pos2, getColorFromPosition, debouncedUpdateColors]);

  const handleEnd = useCallback(() => {
    // 拖拽结束时立即应用待更新的颜色
    flushPendingUpdate();
    setIsDragging1(false);
    setIsDragging2(false);
  }, [flushPendingUpdate]);

  // 全局事件监听
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    if (isDragging1 || isDragging2) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', onTouchMove);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging1, isDragging2, handleMove, handleEnd]);

  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // 推荐模式：当颜色改变时更新推荐
  const primaryColor = colors[0];
  useEffect(() => {
    if (mode === 'recommend' && primaryColor) {
      const scheme = getRecommendedScheme(primaryColor);
      setRecommendedScheme(scheme);
    }
  }, [mode, primaryColor]);

  // 应用推荐方案
  const applyRecommendedScheme = () => {
    if (recommendedScheme) {
      onColorsChange(recommendedScheme.colors.slice(0, maxColors));
      setSelectedHarmonyType(recommendedScheme.type);
    }
  };

  // 应用特定和谐类型
  const applyHarmonyType = (type: HarmonyType) => {
    if (colors.length > 0) {
      const schemes = getAllHarmonySchemes(colors[0]);
      const scheme = schemes.find(s => s.type === type);
      if (scheme) {
        onColorsChange(scheme.colors.slice(0, maxColors));
        setSelectedHarmonyType(type);
      }
    }
  };

  const screenPos1 = getPositionFromColor(pos1);
  const screenPos2 = getPositionFromColor(pos2);

  const harmonyOptions: { type: HarmonyType; label: string }[] = [
    { type: 'complementary', label: '互补色' },
    { type: 'analogous', label: '类似色' },
    { type: 'triadic', label: '三角色' },
    { type: 'splitComplementary', label: '分裂互补' },
    { type: 'tetradic', label: '四角色' },
    { type: 'monochromatic', label: '单色系' },
  ];

  return (
    <div className="space-y-6">
      {/* 模式切换 */}
      <div className="flex gap-2 p-1 bg-muted rounded-xl">
        <button
          onClick={() => setMode('free')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
            mode === 'free'
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <MousePointer2 className="w-4 h-4" />
          自由选择
        </button>
        <button
          onClick={() => setMode('recommend')}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all",
            mode === 'recommend'
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="w-4 h-4" />
          推荐选择
        </button>
      </div>

      {/* 色轮 */}
      <div className="flex justify-center">
        <div
          ref={wheelRef}
          className="relative"
          style={{ width: wheelSize, height: wheelSize }}
        >
          <canvas
            ref={canvasRef}
            width={wheelSize}
            height={wheelSize}
            className="rounded-full"
          />

          {/* 选择器1 */}
          <div
            className={cn(
              "absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-3 border-white shadow-lg cursor-grab active:cursor-grabbing transition-transform hover:scale-110",
              isDragging1 && "scale-125 cursor-grabbing"
            )}
            style={{
              left: screenPos1.x,
              top: screenPos1.y,
              backgroundColor: hslToHex({ h: pos1.hue, s: pos1.saturation, l: 50 }),
              boxShadow: `0 2px 8px rgba(0,0,0,0.3), 0 0 0 2px white`
            }}
            onMouseDown={handleStart1}
            onTouchStart={handleStart1}
          />

          {/* 选择器2 */}
          <div
            className={cn(
              "absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-3 border-white shadow-lg cursor-grab active:cursor-grabbing transition-transform hover:scale-110",
              isDragging2 && "scale-125 cursor-grabbing"
            )}
            style={{
              left: screenPos2.x,
              top: screenPos2.y,
              backgroundColor: hslToHex({ h: pos2.hue, s: pos2.saturation, l: 50 }),
              boxShadow: `0 2px 8px rgba(0,0,0,0.3), 0 0 0 2px white`
            }}
            onMouseDown={handleStart2}
            onTouchStart={handleStart2}
          />

          {/* 中心点 */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md" />
        </div>
      </div>

      {/* 当前选择的颜色显示 */}
      <div className="flex justify-center gap-4">
        {colors.slice(0, 2).map((color, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-xl shadow-md border-2 border-white"
              style={{ backgroundColor: color }}
            />
            <div className="flex flex-col">
              <span className="font-mono text-sm text-muted-foreground">{color.toUpperCase()}</span>
              <span className="text-xs text-muted-foreground/60">
                H:{index === 0 ? pos1.hue : pos2.hue}° S:{index === 0 ? pos1.saturation : pos2.saturation}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* 推荐模式内容 */}
      {mode === 'recommend' && (
        <div className="space-y-4">
          {/* 推荐方案 */}
          {recommendedScheme && (
            <div className="bg-gradient-to-r from-primary/5 to-chart-2/5 rounded-xl p-4 border border-primary/10">
              <div className="flex items-center gap-2 mb-3">
                <Wand2 className="w-4 h-4 text-primary" />
                <span className="font-semibold text-sm">AI 推荐方案</span>
                <span className="text-xs text-muted-foreground">({recommendedScheme.name})</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3">{recommendedScheme.description}</p>
              <div className="flex gap-2 mb-3">
                {recommendedScheme.colors.map((color, idx) => (
                  <div
                    key={idx}
                    className="w-8 h-8 rounded-lg shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <Button
                size="sm"
                onClick={applyRecommendedScheme}
                className="w-full"
              >
                <Check className="w-4 h-4 mr-1" />
                应用推荐方案
              </Button>
            </div>
          )}

          {/* 和谐类型选择 */}
          <div className="space-y-2">
            <span className="text-sm font-medium text-muted-foreground">其他和谐方案</span>
            <div className="grid grid-cols-3 gap-2">
              {harmonyOptions.map((option) => (
                <button
                  key={option.type}
                  onClick={() => applyHarmonyType(option.type)}
                  className={cn(
                    "py-2 px-3 rounded-lg text-xs font-medium transition-all border",
                    selectedHarmonyType === option.type
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background border-border hover:border-primary/50"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 颜色列表 */}
      {colors.length > 2 && (
        <div className="space-y-2">
          <span className="text-sm font-medium text-muted-foreground">完整配色方案</span>
          <div className="flex flex-wrap gap-2">
            {colors.map((color, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg"
              >
                <div
                  className="w-5 h-5 rounded-md"
                  style={{ backgroundColor: color }}
                />
                <span className="font-mono text-xs">{color.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
