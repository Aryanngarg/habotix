"use client";

import React, { useEffect, useRef } from "react";

interface Particle3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  alpha: number;
}

export function Obsidian3DBackground({
  wallpaperUrl,
}: {
  wallpaperUrl: string;
}) {
  const primaryLayerRef = useRef<HTMLDivElement>(null);
  const secondaryLayerRef = useRef<HTMLDivElement>(null);
  const glowLayerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let pointerClientX = typeof window !== "undefined" ? window.innerWidth * 0.65 : 800;
    let pointerClientY = typeof window !== "undefined" ? window.innerHeight * 0.45 : 400;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 to 1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx;
      targetY = ny;
      pointerClientX = e.clientX;
      pointerClientY = e.clientY;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // 3D depth particles for volumetric micro-detail
    const particles: Particle3D[] = Array.from({ length: 78 }, () => ({
      x: (Math.random() - 0.5) * 2200,
      y: (Math.random() - 0.5) * 1400,
      z: Math.random() * 900 + 120,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.15 - Math.random() * 0.25,
      vz: (Math.random() - 0.5) * 0.4,
      size: 0.9 + Math.random() * 1.9,
      alpha: 0.18 + Math.random() * 0.55,
    }));

    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = (now - startTime) * 0.001;

      // Smooth lerp toward pointer
      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;

      // Subtle autonomous 3D breathing drift
      const driftX = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.22;
      const driftY = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.28) * 0.18;

      const rx = -(currentY + driftY) * 2.4;
      const ry = (currentX + driftX) * 3.0;
      const tx = -(currentX + driftX) * 18;
      const ty = -(currentY + driftY) * 14;

      if (primaryLayerRef.current) {
        primaryLayerRef.current.style.transform = `perspective(1400px) rotateX(${rx.toFixed(
          3
        )}deg) rotateY(${ry.toFixed(3)}deg) translate3d(${tx.toFixed(
          2
        )}px, ${ty.toFixed(2)}px, 0) scale(1.07)`;
      }

      if (secondaryLayerRef.current) {
        secondaryLayerRef.current.style.transform = `perspective(1400px) rotateX(${(
          rx * 0.7
        ).toFixed(3)}deg) rotateY(${(ry * 0.7).toFixed(
          3
        )}deg) translate3d(${(-tx * 0.65).toFixed(2)}px, ${(-ty * 0.65).toFixed(
          2
        )}px, 0) scaleX(-1) rotate(12deg)`;
      }

      if (glowLayerRef.current) {
        glowLayerRef.current.style.background = `radial-gradient(620px circle at ${pointerClientX.toFixed(
          0
        )}px ${pointerClientY.toFixed(
          0
        )}px, rgba(255, 255, 255, 0.055) 0%, rgba(212, 212, 216, 0.02) 38%, transparent 72%)`;
      }

      // Render 3D projected silver particles
      if (ctx && !prefersReducedMotion) {
        ctx.clearRect(0, 0, width, height);
        const focalLength = 520;
        const cx = width * 0.5 + (currentX + driftX) * 28;
        const cy = height * 0.5 + (currentY + driftY) * 22;

        const projected: { sx: number; sy: number; scale: number; alpha: number; size: number }[] = [];

        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;

          if (p.y < -750) p.y = 750;
          if (p.x < -1150) p.x = 1150;
          if (p.x > 1150) p.x = -1150;
          if (p.z < 90) p.z = 980;
          if (p.z > 1000) p.z = 110;

          const scale = focalLength / p.z;
          const sx = cx + p.x * scale;
          const sy = cy + p.y * scale;

          if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) {
            continue;
          }

          const depthAlpha = Math.min(1, Math.max(0.08, (1 - p.z / 1050) * p.alpha));
          const r = Math.max(0.6, p.size * scale);

          projected.push({ sx, sy, scale, alpha: depthAlpha, size: r });

          // Soft specular halo
          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.8);
          grad.addColorStop(0, `rgba(250, 250, 250, ${depthAlpha})`);
          grad.addColorStop(0.45, `rgba(212, 212, 216, ${depthAlpha * 0.35})`);
          grad.addColorStop(1, "rgba(212, 212, 216, 0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        // Subtle 3D caustic filament links between nearby foreground particles
        ctx.lineWidth = 0.6;
        for (let i = 0; i < projected.length; i++) {
          const a = projected[i];
          if (a.scale < 0.72) continue;
          for (let j = i + 1; j < projected.length; j++) {
            const b = projected[j];
            if (b.scale < 0.72) continue;
            const dx = a.sx - b.sx;
            const dy = a.sy - b.sy;
            const distSq = dx * dx + dy * dy;
            if (distSq < 15000) {
              const linkAlpha = (1 - distSq / 15000) * 0.11;
              ctx.strokeStyle = `rgba(228, 228, 231, ${linkAlpha})`;
              ctx.beginPath();
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(b.sx, b.sy);
              ctx.stroke();
            }
          }
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-canvas"
    >
      <div className="ember-fire-fallback absolute inset-0" />

      {/* Primary 4K UHD 3D Smoked Glass Sculpture Layer with 3D Parallax */}
      <div
        ref={primaryLayerRef}
        className="absolute inset-0 bg-cover bg-center opacity-95 will-change-transform"
        style={{
          backgroundImage: `url("${wallpaperUrl}")`,
          filter: "contrast(1.06) brightness(1.03)",
          WebkitMaskImage:
            "radial-gradient(ellipse 92% 92% at 68% 50%, rgba(0,0,0,1) 35%, rgba(0,0,0,0.68) 72%, rgba(0,0,0,0.22) 100%)",
          maskImage:
            "radial-gradient(ellipse 92% 92% at 68% 50%, rgba(0,0,0,1) 35%, rgba(0,0,0,0.68) 72%, rgba(0,0,0,0.22) 100%)",
        }}
      />

      {/* Secondary Depth-Offset Mirrored 3D Ribbon Layer */}
      <div
        ref={secondaryLayerRef}
        className="absolute -bottom-24 -left-24 w-[54vw] h-[54vh] bg-cover bg-center opacity-40 will-change-transform"
        style={{
          backgroundImage: `url("${wallpaperUrl}")`,
          WebkitMaskImage:
            "linear-gradient(to top, rgba(0,0,0,0.90) 10%, rgba(0,0,0,0.30) 58%, transparent 100%)",
          maskImage:
            "linear-gradient(to top, rgba(0,0,0,0.90) 10%, rgba(0,0,0,0.30) 58%, transparent 100%)",
        }}
      />

      {/* Interactive Volumetric Silver Rim-Light */}
      <div ref={glowLayerRef} className="absolute inset-0 transition-opacity duration-300" />

      {/* HiDPI 3D Projected Volumetric Micro-Particles & Caustics */}
      <canvas ref={canvasRef} className="absolute inset-0 opacity-85" />

      {/* Center Dark Radial Vignette for Typography Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 46% 45%, rgba(8, 8, 10, 0.42) 0%, rgba(8, 8, 10, 0.14) 55%, transparent 85%)",
        }}
      />

      {/* Ultra-Fine Film Grain to Eliminate Gradient Banding */}
      <div className="ember-noise absolute inset-0" />
    </div>
  );
}
