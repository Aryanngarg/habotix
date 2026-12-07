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
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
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

      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;

      const driftX = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.22;
      const driftY = prefersReducedMotion ? 0 : Math.cos(elapsed * 0.28) * 0.18;

      const rx = -(currentY + driftY) * 2.6;
      const ry = (currentX + driftX) * 3.2;
      const tx = -(currentX + driftX) * 20;
      const ty = -(currentY + driftY) * 15;

      if (primaryLayerRef.current) {
        primaryLayerRef.current.style.transform = `perspective(1400px) rotateX(${rx.toFixed(
          3
        )}deg) rotateY(${ry.toFixed(3)}deg) translate3d(${tx.toFixed(
          2
        )}px, ${ty.toFixed(2)}px, 0) scale(1.06)`;
      }

      if (secondaryLayerRef.current) {
        secondaryLayerRef.current.style.transform = `perspective(1400px) rotateX(${(
          rx * 0.75
        ).toFixed(3)}deg) rotateY(${(ry * 0.75).toFixed(
          3
        )}deg) translate3d(${(-tx * 0.7).toFixed(2)}px, ${(-ty * 0.7).toFixed(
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

          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.8);
          grad.addColorStop(0, `rgba(250, 250, 250, ${depthAlpha})`);
          grad.addColorStop(0.45, `rgba(212, 212, 216, ${depthAlpha * 0.35})`);
          grad.addColorStop(1, "rgba(212, 212, 216, 0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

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

  const hasCustomWallpaper = Boolean(wallpaperUrl);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-canvas"
    >
      <div className="ember-fire-fallback absolute inset-0" />

      {hasCustomWallpaper ? (
        <>
          <div
            ref={primaryLayerRef}
            className="absolute inset-0 bg-cover bg-center opacity-95 will-change-transform"
            style={{
              backgroundImage: `url("${wallpaperUrl}")`,
              filter: "contrast(1.06) brightness(1.03)",
            }}
          />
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
        </>
      ) : (
        <>
          {/* Primary Right-Side 3D Moving Smoked-Glass Leaf Blades */}
          <div
            ref={primaryLayerRef}
            className="absolute inset-y-0 right-0 w-[74vw] max-w-[1260px] will-change-transform"
            style={{
              WebkitMaskImage:
                "linear-gradient(to left, rgba(0,0,0,1) 36%, rgba(0,0,0,0.58) 72%, transparent 100%)",
              maskImage:
                "linear-gradient(to left, rgba(0,0,0,1) 36%, rgba(0,0,0,0.58) 72%, transparent 100%)",
            }}
          >
            <svg
              viewBox="0 0 1200 1200"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="leafBackGrad" x1="15%" y1="100%" x2="85%" y2="5%">
                  <stop offset="0%" stopColor="#08080A" stopOpacity="0" />
                  <stop offset="35%" stopColor="#1B1C21" stopOpacity="0.82" />
                  <stop offset="76%" stopColor="#383942" stopOpacity="0.88" />
                  <stop offset="100%" stopColor="#71717A" stopOpacity="0.58" />
                </linearGradient>
                <linearGradient id="leafMidGrad" x1="0%" y1="100%" x2="85%" y2="0%">
                  <stop offset="0%" stopColor="#0D0D10" stopOpacity="0.95" />
                  <stop offset="48%" stopColor="#24252B" stopOpacity="0.88" />
                  <stop offset="84%" stopColor="#4F505A" stopOpacity="0.76" />
                  <stop offset="100%" stopColor="#A1A1AA" stopOpacity="0.62" />
                </linearGradient>
                <linearGradient id="leafFrontGrad" x1="20%" y1="100%" x2="80%" y2="10%">
                  <stop offset="0%" stopColor="#08080A" stopOpacity="0" />
                  <stop offset="52%" stopColor="#2F3038" stopOpacity="0.72" />
                  <stop offset="88%" stopColor="#71717A" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="#E4E4E7" stopOpacity="0.46" />
                </linearGradient>
                <linearGradient id="leafRim" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.02" />
                  <stop offset="55%" stopColor="#E4E4E7" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.48" />
                </linearGradient>
              </defs>

              {/* Back 3D Depth Leaf Plane */}
              <g className="leaf-sway-back">
                <path
                  d="M310 1200 C425 990, 515 880, 575 710 C615 590, 605 470, 665 340 C705 490, 755 660, 805 860 C835 980, 855 1090, 885 1200 Z"
                  fill="#18181C"
                  opacity="0.64"
                />
                <path
                  d="M440 1200 C510 920, 620 790, 690 540 C740 360, 730 180, 840 30 C875 215, 935 345, 1005 530 C1070 705, 1135 925, 1200 1200 Z"
                  fill="url(#leafBackGrad)"
                  stroke="url(#leafRim)"
                  strokeWidth="1.2"
                />
              </g>

              {/* Mid 3D Depth Leaf Plane */}
              <g className="leaf-sway-mid">
                <path
                  d="M560 1200 C615 950, 740 810, 815 585 C875 390, 870 215, 970 85 C1020 260, 1085 430, 1155 645 C1185 765, 1200 960, 1200 1200 Z"
                  fill="url(#leafMidGrad)"
                  stroke="url(#leafRim)"
                  strokeWidth="1.4"
                />
              </g>

              {/* Front 3D Depth Specular Leaf Blade */}
              <g className="leaf-sway-front">
                <path
                  d="M720 1200 C760 990, 850 860, 920 660 C980 490, 1000 315, 1085 185 C1120 355, 1165 545, 1200 785 L1200 1200 Z"
                  fill="url(#leafFrontGrad)"
                  stroke="url(#leafRim)"
                  strokeWidth="1.6"
                />
              </g>
            </svg>
          </div>

          {/* Secondary Bottom-Left 3D Moving Mirrored Leaf Wave */}
          <div
            ref={secondaryLayerRef}
            className="absolute -bottom-24 -left-24 w-[54vw] h-[54vh] opacity-55 will-change-transform"
            style={{
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,0.95) 10%, rgba(0,0,0,0.35) 58%, transparent 100%)",
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,0.95) 10%, rgba(0,0,0,0.35) 58%, transparent 100%)",
            }}
          >
            <svg
              viewBox="0 0 1200 1200"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full overflow-visible"
            >
              <g className="leaf-sway-mid">
                <path
                  d="M440 1200 C510 920, 620 790, 690 540 C740 360, 730 180, 840 30 C875 215, 935 345, 1005 530 C1070 705, 1135 925, 1200 1200 Z"
                  fill="url(#leafBackGrad)"
                  stroke="url(#leafRim)"
                  strokeWidth="1.2"
                />
                <path
                  d="M560 1200 C615 950, 740 810, 815 585 C875 390, 870 215, 970 85 C1020 260, 1085 430, 1155 645 C1185 765, 1200 960, 1200 1200 Z"
                  fill="url(#leafMidGrad)"
                  stroke="url(#leafRim)"
                  strokeWidth="1.2"
                />
              </g>
            </svg>
          </div>
        </>
      )}

      {/* Interactive Volumetric Silver Rim-Light */}
      <div ref={glowLayerRef} className="absolute inset-0 transition-opacity duration-300" />

      {/* HiDPI 3D Projected Volumetric Micro-Particles & Caustics */}
      <canvas ref={canvasRef} className="absolute inset-0 opacity-85" />

      {/* Center Dark Radial Vignette for Typography Contrast */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 46% 45%, rgba(8, 8, 10, 0.45) 0%, rgba(8, 8, 10, 0.16) 55%, transparent 85%)",
        }}
      />

      {/* Ultra-Fine Film Grain to Eliminate Gradient Banding */}
      <div className="ember-noise absolute inset-0" />
    </div>
  );
}
