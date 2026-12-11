"use client";

import { useEffect, type RefObject } from "react";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, alpha: number): number {
  return start + (end - start) * alpha;
}

export function formatEur(amount: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Tracks an element's scroll progress [0, 1] without triggering React re-renders.
 * Uses passive scroll listeners + smoothed rAF lerp writing directly to a callback.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  onProgress: (progress: number) => void,
  {
    enabled = true,
    mode = "pin",
    smooth = 0.16,
  }: {
    enabled?: boolean;
    mode?: "pin" | "flow";
    smooth?: number;
  } = {},
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!enabled) {
      onProgress(0);
      return;
    }

    let target = 0;
    let current = 0;
    let rafId = 0;
    let active = false;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      if (mode === "pin") {
        const travel = Math.max(rect.height - vh, 1);
        target = clamp(-rect.top / travel, 0, 1);
      } else {
        const total = rect.height + vh;
        target = clamp((vh - rect.top) / Math.max(total, 1), 0, 1);
      }
    };

    const tick = () => {
      current = lerp(current, target, smooth);
      if (Math.abs(target - current) < 0.0008) {
        current = target;
        onProgress(current);
        active = false;
        return;
      }
      onProgress(current);
      rafId = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      measure();
      if (!active) {
        active = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    measure();
    current = target;
    onProgress(current);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ref, onProgress, enabled, mode, smooth]);
}

/**
 * Fine-pointer 3D tilt + specular sheen tracker writing directly to element styles.
 */
export function usePointerTilt(
  ref: RefObject<HTMLElement | null>,
  {
    maxDeg = 3.2,
    enabled = true,
  }: {
    maxDeg?: number;
    enabled?: boolean;
  } = {},
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) {
      if (el) el.style.transform = "";
      return;
    }
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let targetRx = 0;
    let targetRy = 0;
    let curRx = 0;
    let curRy = 0;
    let gx = 50;
    let gy = 50;
    let rafId = 0;
    let running = false;

    const frame = () => {
      curRx = lerp(curRx, targetRx, 0.18);
      curRy = lerp(curRy, targetRy, 0.18);
      el.style.transform = `perspective(1100px) rotateX(${curRx.toFixed(3)}deg) rotateY(${curRy.toFixed(3)}deg) translate3d(0, 0, 0)`;
      el.style.setProperty("--glare-x", `${gx.toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${gy.toFixed(1)}%`);

      if (
        Math.abs(targetRx - curRx) < 0.02 &&
        Math.abs(targetRy - curRy) < 0.02
      ) {
        if (targetRx === 0 && targetRy === 0) {
          el.style.transform = "";
        }
        running = false;
        return;
      }
      rafId = window.requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      targetRy = (nx - 0.5) * 2 * maxDeg;
      targetRx = (0.5 - ny) * 2 * maxDeg;
      gx = nx * 100;
      gy = ny * 100;
      kick();
    };

    const onLeave = () => {
      targetRx = 0;
      targetRy = 0;
      kick();
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
      el.style.transform = "";
    };
  }, [ref, maxDeg, enabled]);
}
