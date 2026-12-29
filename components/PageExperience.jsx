import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import About from './About';
import Contact from './Contact';
import Experience from './Experience';
import FigureBackground from './FigureBackground';
import Footer from './Footer';
import Hero from './Hero';
import MarginFigures from './MarginFigures';
import Navbar from './Navbar';
import Projects from './Projects';
import SkillRain from './SkillRain';

const PageExperience = () => (
  <div className="relative isolate min-h-screen overflow-x-hidden">
    {/* Ambient background living behind the portfolio content. */}
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-base-100" aria-hidden="true">
      {/* Grid Pattern Layer */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, color-mix(in srgb, var(--color-secondary) 20%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-secondary) 20%, transparent) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          backgroundPosition: 'center center',
        }}
      />

      <FigureBackground />

      {/* Preserve the hero's translucent color wash and bottom fade. */}
      <div className="absolute inset-0 z-10 bg-base-100/50" />
      <div
        className="absolute inset-x-0 bottom-0 z-20 h-32"
        style={{
          backgroundImage:
            'linear-gradient(to bottom, transparent, var(--color-base-100))',
        }}
      />
    </div>

    <div className="relative z-10">
      <Navbar />
      <Hero />
      <div className="relative bg-base-100">
        <MarginFigures />
        <Experience />
        <Projects />
        <About />
      </div>
      <div className="relative">
        <Contact />
        <Footer />
        <SkillRain />
      </div>
    </div>

    <Analytics />
    <SpeedInsights />
  </div>
);

export default PageExperience;
