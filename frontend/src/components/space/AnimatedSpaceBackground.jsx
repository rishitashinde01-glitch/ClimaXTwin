/**
 * AnimatedSpaceBackground.jsx — ClimaXTwin
 * High-Performance Animated Space Background Component.
 * - Plays 290 JPG frames (/assets/space/frames/ezgif-frame-001.jpg .. 290.jpg) smoothly via HTML5 Canvas
 * - Progressive sliding-window preloading to optimize RAM/VRAM on Desktop & Mobile (Capacitor)
 * - requestAnimationFrame rendering with FPS throttling (~24 FPS target)
 * - Automatic pause on document visibility change (hidden tab/background)
 * - Respects prefers-reduced-motion media query and eco performance mode
 * - Graceful fallback to dark radial space gradient on initial load or frame missing
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';

const TOTAL_FRAMES = 290;
const TARGET_FPS = 24;
const FRAME_INTERVAL = 1000 / TARGET_FPS;
const BUFFER_WINDOW_AHEAD = 30;
const MAX_CACHE_SIZE = 60;

const getFramePath = (index) => {
  const padded = String(index).padStart(3, '0');
  return `/assets/space/frames/ezgif-frame-${padded}.jpg`;
};

export const AnimatedSpaceBackground = ({
  isPerformanceMode = false,
  hideEarth = false,
  className = "fixed inset-0 pointer-events-none"
}) => {
  const canvasRef = useRef(null);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Animation & Cache State
  const currentFrameRef = useRef(1);
  const frameCacheRef = useRef(new Map()); // Map<number, HTMLImageElement>
  const loadingSetRef = useRef(new Set()); // Set<number>
  const animFrameIdRef = useRef(null);
  const lastDrawTimeRef = useRef(0);
  const isReducedMotionRef = useRef(false);

  // Helper to load a single frame image into cache
  const loadFrame = useCallback((frameNum) => {
    if (frameNum < 1 || frameNum > TOTAL_FRAMES) return;
    if (frameCacheRef.current.has(frameNum) || loadingSetRef.current.has(frameNum)) return;

    loadingSetRef.current.add(frameNum);
    const img = new Image();
    img.src = getFramePath(frameNum);
    img.onload = () => {
      frameCacheRef.current.set(frameNum, img);
      loadingSetRef.current.delete(frameNum);
      if (frameNum === 1) {
        setInitialLoaded(true);
      }
    };
    img.onerror = () => {
      loadingSetRef.current.delete(frameNum);
      if (frameNum === 1 && !initialLoaded) {
        setHasError(true);
      }
    };
  }, [initialLoaded]);

  // Manage sliding cache buffer around current frame
  const updateBuffer = useCallback((currentFrame) => {
    // Preload ahead
    for (let i = 0; i <= BUFFER_WINDOW_AHEAD; i++) {
      let target = currentFrame + i;
      if (target > TOTAL_FRAMES) {
        target = target - TOTAL_FRAMES;
      }
      loadFrame(target);
    }

    // Evict old frames if cache gets too large
    const cache = frameCacheRef.current;
    if (cache.size > MAX_CACHE_SIZE) {
      for (const [key] of cache.entries()) {
        if (cache.size <= MAX_CACHE_SIZE) break;
        // Keep frame 1 and nearby frames
        if (key !== 1 && (key < currentFrame - 10 || key > currentFrame + BUFFER_WINDOW_AHEAD + 10)) {
          cache.delete(key);
        }
      }
    }
  }, [loadFrame]);

  // Draw current frame image onto Canvas with "cover" sizing logic
  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const currentFrame = currentFrameRef.current;
    let img = frameCacheRef.current.get(currentFrame);

    // Fallback to frame 1 or nearest cached frame if target frame isn't ready yet
    if (!img || !img.complete || img.naturalWidth === 0) {
      img = frameCacheRef.current.get(1);
    }

    if (img && img.complete && img.naturalWidth > 0) {
      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      const canvasRatio = cw / ch;
      const imgRatio = iw / ih;

      let renderWidth, renderHeight, offsetX, offsetY;

      if (canvasRatio > imgRatio) {
        renderWidth = cw;
        renderHeight = cw / imgRatio;
        offsetX = 0;
        offsetY = (ch - renderHeight) / 2;
      } else {
        renderWidth = ch * imgRatio;
        renderHeight = ch;
        offsetX = (cw - renderWidth) / 2;
        offsetY = 0;
      }

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, offsetX, offsetY, renderWidth, renderHeight);
    }
  }, []);

  // Handle Resize & DPR
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      renderCanvas();
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [renderCanvas]);

  // Accessibility check for reduced motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    isReducedMotionRef.current = mediaQuery.matches;

    const listener = (e) => {
      isReducedMotionRef.current = e.matches;
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', listener);
    }
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', listener);
      }
    };
  }, []);

  // Primary animation loop
  useEffect(() => {
    if (hideEarth) return;

    // Load Frame 1 immediately
    loadFrame(1);
    updateBuffer(1);

    const animate = (timestamp) => {
      if (!lastDrawTimeRef.current) lastDrawTimeRef.current = timestamp;
      const elapsed = timestamp - lastDrawTimeRef.current;

      const effectiveInterval = isPerformanceMode ? FRAME_INTERVAL * 2 : FRAME_INTERVAL;

      if (elapsed >= effectiveInterval) {
        lastDrawTimeRef.current = timestamp - (elapsed % effectiveInterval);

        // Advance frame if not paused by reduced motion or visibility
        if (!isReducedMotionRef.current && document.visibilityState === 'visible') {
          currentFrameRef.current = (currentFrameRef.current % TOTAL_FRAMES) + 1;
          updateBuffer(currentFrameRef.current);
        }

        renderCanvas();
      }

      animFrameIdRef.current = requestAnimationFrame(animate);
    };

    animFrameIdRef.current = requestAnimationFrame(animate);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        lastDrawTimeRef.current = performance.now();
        renderCanvas();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [hideEarth, isPerformanceMode, loadFrame, updateBuffer, renderCanvas]);

  if (hideEarth) return null;

  return (
    <div className={className} style={{ zIndex: 0 }}>
      {/* Fallback space gradient displayed during initial frame load or error */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
        style={{
          background: 'radial-gradient(ellipse at center, #0a192f 0%, #030a16 65%, #020617 100%)',
          opacity: initialLoaded && !hasError ? 0 : 1
        }}
      />
      {/* HTML5 Canvas rendering space sequence */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
        style={{ opacity: initialLoaded ? 1 : 0 }}
      />
    </div>
  );
};

export default AnimatedSpaceBackground;
