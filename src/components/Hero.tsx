import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Braces, Cloud, Download, ExternalLink, Zap } from 'lucide-react';
import { profile } from '@/data/siteData';
import { heroMotion } from '@/config/heroMotion';

type HeroProps = {
  onViewProjects: () => void;
  resumeAvailable: boolean;
  resumeHref: string;
};

export function Hero({ onViewProjects, resumeAvailable, resumeHref }: HeroProps) {
  const [scrollHintVisible, setScrollHintVisible] = useState(true);

  useEffect(() => {
    const update = () => setScrollHintVisible(window.scrollY <= heroMotion.scrollHint.hideAt);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const scrollToAbout = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="home" className="hero-section" aria-labelledby="hero-name">
      <div className="hero-dots hero-dots--top" aria-hidden="true" />
      <div className="hero-dots hero-dots--bottom" aria-hidden="true" />
      <div className="hero-section__copy">
        <motion.p
          className="hero-badge"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.badge }}
        >
          <span aria-hidden="true" />
          DEVOPS / CLOUD ENGINEERING
        </motion.p>
        <motion.h1
          id="hero-name"
          aria-label="Sowmiya S"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.name }}
        >
          <span className="hero-name__typed" aria-hidden="true">
            <span>Sowmiya </span><span className="hero-section__name">S</span>
          </span>
          <span className="hero-name__caret" aria-hidden="true" />
        </motion.h1>
        <motion.p
          className="hero-section__statement"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.statement }}
        >
          {['Build.', 'Automate.', 'Deploy.'].map((word, index) => (
            <motion.span
              key={word}
              className={word === 'Deploy.' ? 'hero-section__statement-accent' : undefined}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: heroMotion.reveal.statement + index * heroMotion.duration.wordStagger }}
            >
              {word}
            </motion.span>
          ))}
        </motion.p>
        <motion.p
          className="hero-section__intro"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.paragraph }}
        >
          {profile.intro}
        </motion.p>

        <motion.div
          className="hero-section__actions"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.actions }}
        >
          <button type="button" onClick={onViewProjects} className="lime-button focus-ring">
            Explore my work <ArrowDownRight aria-hidden="true" />
          </button>
          {resumeAvailable ? (
            <a href={resumeHref} download className="quiet-button focus-ring">
              Resume <Download aria-hidden="true" />
            </a>
          ) : null}
          <a href={profile.github} target="_blank" rel="noreferrer" className="quiet-button focus-ring">
            GitHub <ExternalLink aria-hidden="true" />
          </a>
        </motion.div>

        <motion.ul
          className="hero-trust"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.trust }}
        >
          <li><Zap aria-hidden="true" /><span>DevOps Enthusiast</span></li>
          <li><Cloud aria-hidden="true" /><span>Cloud Learner</span></li>
          <li><Braces aria-hidden="true" /><span>Problem Solver</span></li>
        </motion.ul>
      </div>

      <button
        type="button"
        className={`hero-scroll-hint ${scrollHintVisible ? '' : 'hero-scroll-hint--hidden'}`}
        onClick={scrollToAbout}
        aria-label="Scroll to about section"
      >
        <span className="hero-scroll-hint__mouse" aria-hidden="true"><span /></span>
        <span>Scroll to explore</span>
      </button>
    </section>
  );
}
