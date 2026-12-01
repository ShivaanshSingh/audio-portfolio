"use client";

import React, { useEffect, useRef } from "react";

interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

const MAX_POINTS = 16;
const MAX_AGE = 20;

export function CursorTrail() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Respect reduced motion and skip on coarse (touch) pointers
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (reducedMotion || coarsePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: -100, y: -100, active: false };
    const ring = { x: -100, y: -100, radius: 9, targetRadius: 9 };
    const points: TrailPoint[] = [];
    let isLightSection = false;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      const firstMove = !pointer.active;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;

      if (firstMove) {
        ring.x = pointer.x;
        ring.y = pointer.y;
      }

      const target = e.target as HTMLElement | null;
      isLightSection = Boolean(target?.closest("#studio"));

      const interactive = Boolean(
        target?.closest("a, button, input, select, textarea, [role='button'], [role='slider']")
      );
      ring.targetRadius = interactive ? 16 : 9;

      points.push({ x: pointer.x, y: pointer.y, age: 0 });
      if (points.length > MAX_POINTS) {
        points.shift();
      }
    };

    const onMouseLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Age & prune ribbon points so tail dissolves cleanly when idle
      for (let i = points.length - 1; i >= 0; i--) {
        points[i].age += 1;
        if (points[i].age > MAX_AGE) {
          points.splice(i, 1);
        }
      }

      // Draw smooth tapered quadratic ribbon
      if (points.length > 1) {
        for (let i = 1; i < points.length; i++) {
          const p0 = points[i - 1];
          const p1 = points[i];
          const life = 1 - p1.age / MAX_AGE;
          const t = i / points.length;
          const alpha = Math.max(0, life * t * (isLightSection ? 0.45 : 0.6));

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineCap = "round";
          ctx.lineWidth = Math.max(0.5, t * 2.2 * life);
          ctx.strokeStyle = isLightSection
            ? `rgba(110, 68, 255, ${alpha})`
            : `rgba(183, 148, 244, ${alpha})`;
          ctx.stroke();
        }
      }

      // Smoothly ease outer harmonic ring toward pointer
      if (pointer.active) {
        ring.x += (pointer.x - ring.x) * 0.2;
        ring.y += (pointer.y - ring.y) * 0.2;
        ring.radius += (ring.targetRadius - ring.radius) * 0.18;

        // Subtle outer ring
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = isLightSection
          ? "rgba(110, 68, 255, 0.45)"
          : "rgba(216, 180, 254, 0.42)";
        ctx.stroke();

        // Crisp center micro-dot
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = isLightSection ? "#6E44FF" : "#9D7BFF";
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[55]"
    />
  );
}
