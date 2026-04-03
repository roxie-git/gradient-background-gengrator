'use client';

import { useRef, useEffect, useCallback } from 'react';
import { hexToHsl, hslToHex, normalizeHue } from '@/lib/colorUtils';

interface ColorWheelProps {
  color1: string;
  color2: string;
  onChange: (color1: string, color2: string) => void;
  showHarmonyLines?: boolean;
}

export function ColorWheel({ color1, color2, onChange, showHarmonyLines = true }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDragging = useRef<'color1' | 'color2' | null>(null);
  const centerRef = useRef({ x: 0, y: 0, radius: 0 });

  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 20;

    centerRef.current = { x: centerX, y: centerY, radius };

    ctx.clearRect(0, 0, width, height);

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 0.5) * (Math.PI / 180);
      const endAngle = (angle + 0.5) * (Math.PI / 180);

      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      gradient.addColorStop(0, `hsl(${angle}, 0%, 50%)`);
      gradient.addColorStop(1, `hsl(${angle}, 100%, 50%)`);

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    if (showHarmonyLines) {
      drawHarmonyMarkers(ctx, centerX, centerY, radius);
    }

    drawColorMarker(ctx, color1, centerX, centerY, radius, '#1E88E5', '1');
    drawColorMarker(ctx, color2, centerX, centerY, radius, '#E53935', '2');
  }, [color1, color2, showHarmonyLines]);

  const drawHarmonyMarkers = (ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) => {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;

    for (let i = 0; i < 12; i++) {
      const angle = (i * 30) * (Math.PI / 180);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.stroke();
    }
  };

  const drawColorMarker = (ctx: CanvasRenderingContext2D, color: string, cx: number, cy: number, radius: number, outlineColor: string, label: string) => {
    const hsl = hexToHsl(color);
    const angle = (hsl.h - 90) * (Math.PI / 180);
    const saturationRadius = (hsl.s / 100) * radius;
    const x = cx + Math.cos(angle) * saturationRadius;
    const y = cy + Math.sin(angle) * saturationRadius;

    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = 'white';
    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 2;
    ctx.fillText(label, x, y);
    ctx.shadowBlur = 0;
  };

  const getColorFromPosition = (x: number, y: number): string => {
    const { x: cx, y: cy, radius } = centerRef.current;
    const dx = x - cx;
    const dy = y - cy;
    const distance = Math.sqrt(dx * dx + dy * dy);

    let hue = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    hue = normalizeHue(hue);

    const saturation = Math.min(100, (distance / radius) * 100);

    return hslToHex({ h: hue, s: saturation, l: 50 });
  };

  const getPositionFromEvent = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const getDistanceToMarker = (x: number, y: number, color: string) => {
    const { x: cx, y: cy, radius } = centerRef.current;
    const hsl = hexToHsl(color);
    const angle = (hsl.h - 90) * (Math.PI / 180);
    const saturationRadius = (hsl.s / 100) * radius;
    const markerX = cx + Math.cos(angle) * saturationRadius;
    const markerY = cy + Math.sin(angle) * saturationRadius;

    const dx = x - markerX;
    const dy = y - markerY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    const pos = getPositionFromEvent(e);
    const dist1 = getDistanceToMarker(pos.x, pos.y, color1);
    const dist2 = getDistanceToMarker(pos.x, pos.y, color2);

    if (dist1 < 20) {
      isDragging.current = 'color1';
    } else if (dist2 < 20) {
      isDragging.current = 'color2';
    } else {
      isDragging.current = 'color1';
      updateColor(pos);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    const pos = getPositionFromEvent(e);
    const dist1 = getDistanceToMarker(pos.x, pos.y, color1);
    const dist2 = getDistanceToMarker(pos.x, pos.y, color2);

    if (dist1 < 30) {
      isDragging.current = 'color1';
    } else if (dist2 < 30) {
      isDragging.current = 'color2';
    } else {
      isDragging.current = 'color1';
      updateColor(pos);
    }
  };

  const updateColor = (pos: { x: number; y: number }) => {
    if (!isDragging.current) return;

    const newColor = getColorFromPosition(pos.x, pos.y);

    if (isDragging.current === 'color1') {
      onChange(newColor, color2);
    } else {
      onChange(color1, newColor);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    const pos = getPositionFromEvent(e);
    updateColor(pos);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    if (!isDragging.current) return;
    const pos = getPositionFromEvent(e);
    updateColor(pos);
  };

  const handleMouseUp = () => {
    isDragging.current = null;
  };

  const handleTouchEnd = () => {
    isDragging.current = null;
  };

  useEffect(() => {
    drawColorWheel();
    window.addEventListener('resize', drawColorWheel);
    return () => window.removeEventListener('resize', drawColorWheel);
  }, [drawColorWheel]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        className="w-full cursor-crosshair touch-none"
        style={{ aspectRatio: '1/1' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />
    </div>
  );
}
