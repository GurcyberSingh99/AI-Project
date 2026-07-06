"use client";

import React, { useEffect, useRef } from 'react';

export interface RadarProps {
  speed?: number;
  scale?: number;
  ringCount?: number;
  spokeCount?: number;
  ringThickness?: number;
  spokeThickness?: number;
  sweepSpeed?: number;
  sweepWidth?: number;
  sweepLobes?: number;
  color?: string;
  backgroundColor?: string;
  falloff?: number;
  brightness?: number;
  enableMouseInteraction?: boolean;
  mouseInfluence?: number;
}

export const Radar: React.FC<RadarProps> = ({
  speed = 0.6,
  scale = 0.5,
  ringCount = 8,
  spokeCount = 8,
  ringThickness = 0.04,
  spokeThickness = 0.01,
  sweepSpeed = 1,
  sweepWidth = 4,
  sweepLobes = 1,
  color = "#277a1d",
  backgroundColor = "#000000",
  falloff = 1.2,
  brightness = 1.3,
  enableMouseInteraction = false,
  mouseInfluence = 0.1
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let startTime = performance.now();
    let mouseX = 0;
    let mouseY = 0;
    let isHovering = false;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };
    
    window.addEventListener('resize', resize);
    resize();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left - canvas.width / 2;
      mouseY = e.clientY - rect.top - canvas.height / 2;
    };
    const handleMouseEnter = () => isHovering = true;
    const handleMouseLeave = () => isHovering = false;

    if (enableMouseInteraction) {
      canvas.addEventListener('mousemove', handleMouseMove);
      canvas.addEventListener('mouseenter', handleMouseEnter);
      canvas.addEventListener('mouseleave', handleMouseLeave);
    }

    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : { r: 39, g: 122, b: 29 };
    };
    const rgbColor = hexToRgb(color);
    const colorStr = `${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b}`;

    const render = (time: number) => {
      const t = (time - startTime) * 0.001 * speed;
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;
      const maxRadius = Math.min(w, h) / 2 * scale;

      // Mouse influence
      let ox = 0;
      let oy = 0;
      if (enableMouseInteraction && isHovering) {
        ox = mouseX * mouseInfluence;
        oy = mouseY * mouseInfluence;
      }

      // Clear background
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, w, h);

      // Draw Rings
      ctx.lineWidth = Math.max(1, ringThickness * maxRadius / ringCount);
      ctx.strokeStyle = `rgba(${colorStr}, ${0.5 * brightness})`;
      for (let i = 1; i <= ringCount; i++) {
        const r = (i / ringCount) * maxRadius;
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw Spokes
      ctx.lineWidth = Math.max(1, spokeThickness * maxRadius / 2);
      ctx.strokeStyle = `rgba(${colorStr}, ${0.3 * brightness})`;
      for (let i = 0; i < spokeCount; i++) {
        const angle = (i / spokeCount) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + ox, cy + oy);
        ctx.lineTo(cx + ox + Math.cos(angle) * maxRadius, cy + oy + Math.sin(angle) * maxRadius);
        ctx.stroke();
      }

      // Draw Sweeping lobes
      for (let i = 0; i < sweepLobes; i++) {
        const sweepAngle = (t * sweepSpeed * Math.PI) + (i * Math.PI * 2 / sweepLobes);
        
        ctx.save();
        ctx.translate(cx + ox, cy + oy);
        
        // Draw tail using segments
        const segments = 60; 
        const tailLength = sweepWidth / 4; 
        for (let j = 0; j < segments; j++) {
           const angle = sweepAngle - (j / segments) * tailLength;
           const alpha = Math.pow(1 - (j / segments), falloff) * 0.8 * brightness;
           ctx.beginPath();
           ctx.moveTo(0, 0);
           ctx.arc(0, 0, maxRadius, angle, angle + tailLength/segments + 0.05); // slight overlap to prevent gaps
           ctx.fillStyle = `rgba(${colorStr}, ${alpha})`;
           ctx.fill();
        }
        
        // Solid leading edge line
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(sweepAngle) * maxRadius, Math.sin(sweepAngle) * maxRadius);
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(${colorStr}, ${1.5 * brightness})`;
        ctx.stroke();
        
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      if (enableMouseInteraction) {
        canvas.removeEventListener('mousemove', handleMouseMove);
        canvas.removeEventListener('mouseenter', handleMouseEnter);
        canvas.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [speed, scale, ringCount, spokeCount, ringThickness, spokeThickness, sweepSpeed, sweepWidth, sweepLobes, color, backgroundColor, falloff, brightness, enableMouseInteraction, mouseInfluence]);

  return <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }} />;
};
