'use client';

import { useEffect, useRef } from 'react';
import { createScene } from '../lib/figures/scene';

const MAX_CANVAS_WIDTH = 2560;
const PARALLAX_PX = 56;
const PARALLAX_SPEED = 7;
// Caps the step after a hidden tab resumes, so the scene picks up where it was.
const MAX_STEP_SECONDS = 0.1;

// Live math and AI figures drifting toward the viewer behind the page.
const FigureBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const drawScene = createScene();
    const target = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    let density = 1;
    let previous = performance.now();
    let frame;

    const resizeObserver = new ResizeObserver(([{ contentRect }]) => {
      density = Math.min(window.devicePixelRatio, MAX_CANVAS_WIDTH / contentRect.width);
      canvas.width = Math.round(contentRect.width * density);
      canvas.height = Math.round(contentRect.height * density);
    });
    resizeObserver.observe(canvas);

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      target.x = (event.clientX / window.innerWidth - 0.5) * PARALLAX_PX;
      target.y = (event.clientY / window.innerHeight - 0.5) * PARALLAX_PX;
    };
    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
    };
    const root = document.documentElement;
    window.addEventListener('pointermove', onPointerMove);
    root.addEventListener('pointerleave', onPointerLeave);

    const tick = (now) => {
      const dt = Math.min(MAX_STEP_SECONDS, Math.max(0, (now - previous) / 1000));
      previous = now;
      const follow = 1 - Math.exp(-PARALLAX_SPEED * dt);
      pointer.x += (target.x - pointer.x) * follow;
      pointer.y += (target.y - pointer.y) * follow;
      ctx.setTransform(density, 0, 0, density, 0, 0);
      drawScene(ctx, canvas.width / density, canvas.height / density, dt, pointer);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  // Canvas text follows the page direction, which would reorder formulas in Arabic.
  return <canvas ref={canvasRef} dir="ltr" className="absolute inset-0 z-[1] h-full w-full opacity-60" />;
};

export default FigureBackground;
