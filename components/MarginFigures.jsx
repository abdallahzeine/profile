'use client';

import { useEffect, useRef, useState } from 'react';
import { createDealer, paintFigure } from '../lib/figures/scene';
import { clamp, rand, smooth } from '../lib/figures/tools';

const CONTENT_REM = 72; // max-w-6xl, the column the sections share
const MIN_MARGIN_PX = 120;
const FIRST_TOP_PX = 330;
const SPACING_PX = 430;
const FADE_SECONDS = 1;
const PLAYBACK_RATE = 1.25;
const MAX_STEP_SECONDS = 0.1;
// Canvas size relative to the figure, so tilted corners are not clipped.
const BLEED = 1.3;

// One slot every SPACING_PX down the page, alternating right and left.
function layoutSlots(width, height) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const margin = (width - CONTENT_REM * rem) / 2;
  if (margin < MIN_MARGIN_PX) return [];

  const figure = Math.min(204, Math.max(120, (margin - 48) * 0.6));
  // Centred in the margin; where it is too narrow, hang off the screen edge
  // rather than run under the text.
  const inset = Math.min(margin / 2, margin - figure / 2 - 8);
  const size = figure * BLEED;
  // How far a larger-than-default figure may grow before it leaves the margin.
  const maxScale = Math.max(1, (margin - 16) / figure);
  const slots = [];
  for (let y = FIRST_TOP_PX; y < height - figure / 2; y += SPACING_PX) {
    const centre = slots.length % 2 ? inset : width - inset;
    slots.push({ left: centre - size / 2, top: y - size / 2, size, maxScale });
  }
  return slots;
}

function fitToDisplay(canvas) {
  const pixels = Math.round(canvas.offsetWidth * Math.min(window.devicePixelRatio, 2));
  canvas.width = pixels;
  canvas.height = pixels;
}

// Live figures in the empty margins beside the sections it is placed behind.
const MarginFigures = () => {
  const rootRef = useRef(null);
  const [slots, setSlots] = useState([]);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setSlots(layoutSlots(contentRect.width, contentRect.height));
    });
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const deal = createDealer();
    const figures = new Map();
    let previous = 0;
    let frame = null;

    const paint = (figure, dt) => {
      const { canvas } = figure;
      figure.age += dt;
      if (!figure.draw || figure.age > figure.life) {
        const { draw, size } = deal();
        figure.draw = draw;
        figure.scale = Math.min(size, figure.maxScale);
        figure.age = 0;
        figure.life = rand(9, 12);
        figure.tilt = rand(-0.12, 0.12);
      }
      const { draw, scale, age, life, tilt } = figure;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      paintFigure(ctx, draw, age * PLAYBACK_RATE, {
        x: canvas.width / 2,
        y: canvas.height * (0.5 + 0.015 * Math.sin(age * 0.8)),
        size: (canvas.width / BLEED) * scale * (0.94 + (0.08 * age) / life),
        rotation: tilt + 0.08 * Math.sin(age * 0.45),
        alpha: smooth(clamp(age / FADE_SECONDS)) * smooth(clamp((life - age) / FADE_SECONDS)),
      });
    };

    const tick = (now) => {
      const dt = Math.min(MAX_STEP_SECONDS, Math.max(0, (now - previous) / 1000));
      previous = now;
      for (const figure of figures.values()) if (figure.visible) paint(figure, dt);
      frame = requestAnimationFrame(tick);
    };

    // Only figures on screen are drawn; one that scrolls away is replaced, so
    // scrolling back shows something new.
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const figure = figures.get(target);
        figure.visible = isIntersecting;
        if (!isIntersecting) figure.draw = null;
      }
      const anyVisible = [...figures.values()].some((figure) => figure.visible);
      if (anyVisible && frame === null) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!anyVisible && frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    });

    for (const [i, canvas] of [...rootRef.current.children].entries()) {
      fitToDisplay(canvas);
      figures.set(canvas, { canvas, maxScale: slots[i].maxScale, visible: false, draw: null, age: 0 });
      observer.observe(canvas);
    }

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [slots]);

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 overflow-hidden opacity-35" aria-hidden="true">
      {slots.map(({ left, top, size }, i) => (
        // Left to right, or the page direction would reorder formulas in Arabic.
        <canvas key={i} dir="ltr" className="absolute" style={{ left, top, width: size, height: size }} />
      ))}
    </div>
  );
};

export default MarginFigures;
