'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMapMarkerAlt, FaFileAlt } from 'react-icons/fa';
import { icons } from '../lib/icons';
import { useLanguage } from '../lib/language';

const TYPING_MS = 20; // per character

// prefix is a word written joined to the text, so no line can break between them.
const TechTooltip = ({ prefix, text, items }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <span 
      className="relative inline-block"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {prefix}
      <span className="text-primary font-medium border-b-2 border-primary/20 hover:border-primary transition-colors cursor-pointer">
        {text}
      </span>
      
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 10, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 10, x: '-50%' }}
            transition={{ duration: 0.2 }}
            className="absolute left-1/2 bottom-full mb-3 flex gap-2 p-2 bg-base-100/90 backdrop-blur-md rounded-xl shadow-xl border border-base-200 min-w-max z-50 pointer-events-none"
          >
            {items.map((item) => {
              const ItemIcon = icons[item.icon];
              return (
                <div key={item.name} className="flex items-center gap-1.5 px-2 py-1 bg-base-200/50 rounded-lg">
                  <ItemIcon className="text-lg" style={{ color: item.color }} />
                  <span className="text-xs font-semibold whitespace-nowrap">{item.name}</span>
                </div>
              );
            })}
            {/* Arrow */}
            <div className="absolute left-1/2 top-full -translate-x-1/2 border-8 border-transparent border-t-base-100/90" />
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
};

const Hero = () => {
  const { language, site: { personalInfo, labels }, hero: { heroBadges, heroTooltips } } = useLanguage();
  const [typed, setTyped] = useState(0);
  const [showRest, setShowRest] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);
  const [isDot, setIsDot] = useState(false);
  const titleText = personalInfo.title;
  const subtitleText = personalInfo.subtitle;
  // Once typed out, a change of language shows the new text whole.
  const displayedTitle = showRest ? titleText : titleText.slice(0, typed);
  const displayedSubtitle = showRest ? subtitleText : subtitleText.slice(0, Math.max(0, typed - titleText.length));

  // Type the title, then the subtitle. A change of language starts over.
  useEffect(() => {
    if (showRest) return;

    const total = titleText.length + subtitleText.length;
    let count = 0;
    let restTimer;
    const typingTimer = setInterval(() => {
      if (count < total) {
        setTyped(++count);
      } else {
        clearInterval(typingTimer);
        // Show rest of elements after typing finishes
        restTimer = setTimeout(() => setShowRest(true), 300);
      }
    }, TYPING_MS);

    return () => {
      clearInterval(typingTimer);
      clearTimeout(restTimer);
    };
  }, [language, showRest, subtitleText, titleText]);

  // After 3 seconds of blinking, turn into a dot
  useEffect(() => {
    if (!showRest) return;

    const dotTimer = setTimeout(() => setIsDot(true), 3000);
    return () => clearTimeout(dotTimer);
  }, [showRest]);

  // Blinking cursor effect - stops when it becomes a dot
  useEffect(() => {
    if (isDot) return;
    
    const cursorTimer = setInterval(() => {
      setCursorVisible(v => !v);
    }, 530);
    return () => clearInterval(cursorTimer);
  }, [isDot]);

  // Split title to highlight name
  const renderTitle = () => {
    const nameStart = titleText.indexOf(personalInfo.name);
    
    if (displayedTitle.length <= nameStart) {
      return displayedTitle;
    }
    
    return (
      <>
        {displayedTitle.slice(0, nameStart)}
        <span className="text-primary">{displayedTitle.slice(nameStart)}</span>
      </>
    );
  };

  return (
    <section
      id="home"
      className="relative min-h-screen overflow-hidden"
    >
      {/* Content Layer */}
      <main className="relative z-10 min-h-screen flex items-center pt-10">
        <div className="hero-content text-start text-base-content px-4 md:px-8 lg:px-16 w-full max-w-6xl mx-auto">
          <div className="w-full">
            {/* Quick Highlights Bar */}
              <div className="flex flex-wrap gap-3 mb-2">
                {heroBadges.map((badge, i) => (
                  <motion.span
                    key={i}
                    className="px-3 py-1.5 bg-primary/15 text-primary rounded-full text-sm font-medium"
                    initial={{ opacity: 0, y: 10 }}
                    animate={showRest ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{ duration: 0.3, delay: 0.4 + i * 0.1 }}
                  >
                    {badge}
                  </motion.span>
                ))}
              </div>
            {/* Main Heading with Typing Effect */}
            <div className="min-h-[6rem] md:min-h-[8rem] lg:min-h-[10rem]">
              <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight mb-2 leading-snug">
                {renderTitle()}
                {displayedTitle.length === titleText.length && <br />}
                {displayedTitle.length === titleText.length && (
                  <span className="text-base-content/80">{displayedSubtitle}</span>
                )}
                <span 
                  className={`inline-block bg-primary transition-all duration-500 ${
                    isDot 
                      ? 'w-2 h-2 rounded-full align-baseline ms-[2px]' 
                      : `w-[0.6em] h-[1em] align-middle ms-1 ${cursorVisible ? 'opacity-100' : 'opacity-0'}`
                  }`} 
                />
              </h1>
            </div>

            {/* Rest of elements - appear after typing */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={showRest ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.6 }}
            >
              {/* Subtext with Tooltips */}
              <div className="text-lg md:text-xl text-base-content/70 mb-4 cursor-default">
                {labels.heroSpecializing}{' '}
                <TechTooltip
                  text={heroTooltips.django.text}
                  items={heroTooltips.django.items}
                />
                {labels.heroAnd}
                <TechTooltip 
                  prefix={heroTooltips.ai.prefix}
                  text={heroTooltips.ai.text}
                  items={heroTooltips.ai.items}
                />
              </div>

              {/* Location Line */}
              <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-base-content/60 mb-8">
                <FaMapMarkerAlt className="text-primary" />
                <span>{personalInfo.location}</span>
                <span>•</span>
                <Link
                  href="/cv"
                  className="inline-flex items-center gap-1 hover:text-primary transition-colors duration-200"
                >
                  <FaFileAlt className="text-sm" />
                  <span>{labels.viewCV}</span>
                </Link>
              </div>

              <div className="flex flex-wrap mb-12">

              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Bottom Fade Gradient */}
      <div
        className="absolute inset-x-0 bottom-0 h-32 z-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, transparent, var(--color-base-100))',
        }}
      />
    </section>
  )
}

export default Hero