'use client';

import { motion } from 'framer-motion';
import { FaGraduationCap, FaBriefcase } from 'react-icons/fa6';
import { useLanguage } from '../lib/language';
import source from '../content/about.json';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  }
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 80, damping: 20 }
  }
};

// Merge Experience + Education into a single timeline, sorted most-recent-first.
// We only sort by start date; overlapping / "Present" entries are kept as-is.
// Dates are read from the English source, so both languages share one order.
const monthMap = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const parseStartDate = (period) => {
  const start = String(period).split('-')[0].trim();
  const match = start.match(/([A-Za-z]{3})?\s*(\d{4})/);
  if (!match) return 0;
  const year = parseInt(match[2], 10);
  const month = match[1] ? (monthMap[match[1]] ?? 0) : 0;
  return new Date(year, month, 1).getTime();
};
const timeline = [
  ...source.experience.map((job, index) => ({
    kind: 'experience',
    index,
    active: job.active,
    start: parseStartDate(job.period),
  })),
  ...source.education.map((edu, index) => ({
    kind: 'education',
    index,
    active: String(edu.period).includes('Present'),
    start: parseStartDate(edu.period),
  })),
].sort((a, b) => b.start - a.start);

const toEntry = {
  experience: (job) => ({
    title: job.title,
    org: job.company,
    meta: job.type,
    period: job.period,
    location: job.location,
    tags: [],
    details: job.details || [],
  }),
  education: (edu) => ({
    title: edu.degree,
    org: edu.university,
    meta: null,
    period: edu.period,
    location: edu.location || null,
    tags: edu.tags,
    program: edu.program,
    details: [],
  }),
};

const Experience = () => {
  const { about, site: { labels } } = useLanguage();

  return (
    <section id="experience" className="relative overflow-hidden py-16 md:py-20">
      <div className="relative z-10 mx-auto max-w-6xl px-4">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-14 text-center"
        >
          <span className="cohere-eyebrow mb-6 inline-flex items-center gap-2 text-primary">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
            {labels.experienceBadge}
          </span>
          <h2 className="cohere-display text-4xl text-base-content md:text-5xl lg:text-6xl">
            {labels.experience}
          </h2>
          <div className="mx-auto mt-8 h-px w-24 bg-rule"></div>
        </motion.div>

        {/* Combined timeline incl. education (most recent first) */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          className="flex flex-col"
        >
          {timeline.map(({ kind, index, active }, i) => {
            const entry = { kind, active, ...toEntry[kind](about[kind][index]) };
            const Icon = entry.kind === 'experience' ? FaBriefcase : FaGraduationCap;
            return (
              <motion.div
                key={i}
                variants={item}
                className="grid gap-3 border-t border-rule py-6 first:border-t-0 md:grid-cols-[2.5rem_1fr_auto] md:gap-5"
              >
                {/* Node */}
                <div
                  className={`hidden h-9 w-9 items-center justify-center rounded-full border md:flex ${
                    entry.active
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-rule-strong text-base-content/40'
                  }`}
                >
                  <Icon className="text-sm" />
                </div>
                {/* Entry content */}
                <div>
                  <h3 className="text-lg font-medium text-base-content">{entry.title}</h3>
                  <div className="mt-0.5 text-sm text-primary/85">{entry.org}{entry.meta ? ` · ${entry.meta}` : ''}</div>
                  {entry.location && <div className="mt-0.5 text-xs text-base-content/50">{entry.location}</div>}
                  {entry.program && <div className="mt-2 text-sm text-base-content/65">{entry.program}</div>}
                  {entry.details?.map((detail, j) => (
                    <p key={j} className="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/65">
                      {detail}
                    </p>
                  ))}
                  {entry.tags.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {entry.tags.map((tag, j) => (
                        <span
                          key={j}
                          className="cohere-eyebrow rounded-full border border-rule px-2.5 py-1 text-[0.6875rem] text-base-content/55"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {/* Period */}
                <div className="md:text-end">
                  <span
                    className={`cohere-eyebrow text-xs ${
                      entry.active
                        ? 'inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-primary'
                        : 'text-base-content/45'
                    }`}
                  >
                    {entry.active && <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />}
                    {entry.period}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default Experience;
