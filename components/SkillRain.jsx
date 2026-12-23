'use client';

import { useEffect, useRef } from 'react';
import { useLanguage } from '../lib/language';
import { hasRoomForRain, startSkillRain } from '../lib/skill-rain';
import { setSkillsAway } from '../lib/skills-away';
import SkillChip from './SkillChip';

// Reaching the end of the page makes the skills rain on the section this is
// placed in. Scrolling back to the Skills section returns them there.
const SkillRain = () => {
  const { language, about } = useLanguage();
  const skills = Object.values(about.skillsData).flat();
  const cancelRef = useRef(null);
  const stageRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stage = stageRef.current;
    const end = endRef.current;
    const home = document.getElementById('skills');
    let physics = null;
    let stopRain = null;
    // One rain per visit to the end: leaving the section readies the next.
    let ready = true;
    let atEnd = false;

    const finish = () => {
      stopRain = null;
      setSkillsAway(false);
    };
    const cancel = () => {
      stopRain?.();
      finish();
    };
    cancelRef.current = cancel;
    const start = async () => {
      if (!hasRoomForRain(stage)) return;
      physics ??= import('matter-js');
      const { default: Matter } = await physics;
      if (!atEnd || !ready || stopRain) return;
      ready = false;
      stopRain = startSkillRain(Matter, stage, [...stage.querySelectorAll('[data-skill]')], finish);
      setSkillsAway(true);
    };

    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (target === end) {
          atEnd = isIntersecting;
          if (atEnd) start();
        } else if (target === stage) {
          if (!isIntersecting) ready = true;
          else if (hasRoomForRain(stage)) physics ??= import('matter-js');
        } else if (isIntersecting && stopRain) {
          cancel();
        }
      }
    });
    observer.observe(end);
    observer.observe(stage);
    if (home) observer.observe(home);
    window.addEventListener('resize', cancel);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', cancel);
      cancel();
    };
  }, []);

  // Chip sizes change with the language, so a rain in progress cannot carry on.
  useEffect(() => () => cancelRef.current?.(), [language]);

  return (
    <div ref={stageRef} className="pointer-events-none absolute inset-0" aria-hidden="true">
      {skills.map((skill, i) => (
        <span
          key={i}
          data-skill
          className="pointer-events-auto invisible absolute left-0 top-0 inline-flex cursor-grab touch-none select-none rounded-lg shadow-[0_8px_18px_-6px_var(--dock-shadow)] active:cursor-grabbing"
        >
          <SkillChip skill={skill} />
        </span>
      ))}
      <div ref={endRef} className="absolute bottom-0 h-px w-full" />
    </div>
  );
};

export default SkillRain;
