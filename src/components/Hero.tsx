import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Braces, Cloud, Download, ExternalLink, Zap } from 'lucide-react';
import { FaJenkins } from 'react-icons/fa';
import { SiDocker, SiLinux } from 'react-icons/si';
import { profile } from '@/data/siteData';
import { heroMotion } from '@/config/heroMotion';

type HeroProps = {
  onViewProjects: () => void;
  resumeAvailable: boolean;
  resumeHref: string;
};

const HERO_MOTION_STYLE: CSSProperties & Record<`--hero-${string}`, string> = {
  '--hero-caret-duration': `${heroMotion.animation.caret}s`,
  '--hero-name-type-duration': `${heroMotion.duration.nameType}s`,
  '--hero-badge-pulse-duration': `${heroMotion.animation.badgePulse}s`,
  '--hero-wheel-duration': `${heroMotion.animation.wheel}s`,
  '--hero-terminal-float-duration': `${heroMotion.animation.terminalFloat}s`,
  '--hero-orbit-one-duration': `${heroMotion.animation.orbitOne}s`,
  '--hero-orbit-two-duration': `${heroMotion.animation.orbitTwo}s`,
  '--hero-tile-linux-duration': `${heroMotion.animation.tile.linux.duration}s`,
  '--hero-tile-linux-delay': `${heroMotion.animation.tile.linux.delay}s`,
  '--hero-tile-linux-pop-delay': `${heroMotion.reveal.cluster + heroMotion.animation.tile.linux.order * heroMotion.animation.tileRevealStagger}s`,
  '--hero-tile-docker-duration': `${heroMotion.animation.tile.docker.duration}s`,
  '--hero-tile-docker-delay': `${heroMotion.animation.tile.docker.delay}s`,
  '--hero-tile-docker-pop-delay': `${heroMotion.reveal.cluster + heroMotion.animation.tile.docker.order * heroMotion.animation.tileRevealStagger}s`,
  '--hero-tile-jenkins-duration': `${heroMotion.animation.tile.jenkins.duration}s`,
  '--hero-tile-jenkins-delay': `${heroMotion.animation.tile.jenkins.delay}s`,
  '--hero-tile-jenkins-pop-delay': `${heroMotion.reveal.cluster + heroMotion.animation.tile.jenkins.order * heroMotion.animation.tileRevealStagger}s`,
  '--hero-tile-aws-duration': `${heroMotion.animation.tile.aws.duration}s`,
  '--hero-tile-aws-delay': `${heroMotion.animation.tile.aws.delay}s`,
  '--hero-tile-aws-pop-delay': `${heroMotion.reveal.cluster + heroMotion.animation.tile.aws.order * heroMotion.animation.tileRevealStagger}s`,
  '--hero-spark-duration': `${heroMotion.animation.sparkle.duration}s`,
  '--hero-tile-reveal-duration': `${heroMotion.animation.tileReveal}s`,
  '--hero-scroll-fade-duration': `${heroMotion.scrollHint.fadeDuration}s`,
  '--hero-spark-delay-1': `${heroMotion.animation.sparkle.delays[0]}s`,
  '--hero-spark-delay-2': `${heroMotion.animation.sparkle.delays[1]}s`,
  '--hero-spark-delay-3': `${heroMotion.animation.sparkle.delays[2]}s`,
  '--hero-spark-delay-4': `${heroMotion.animation.sparkle.delays[3]}s`,
  '--hero-spark-delay-5': `${heroMotion.animation.sparkle.delays[4]}s`,
  '--hero-spark-delay-6': `${heroMotion.animation.sparkle.delays[5]}s`,
  '--hero-spark-delay-7': `${heroMotion.animation.sparkle.delays[6]}s`,
  '--hero-spark-delay-8': `${heroMotion.animation.sparkle.delays[7]}s`,
};

function AwsMark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <text x="32" y="36" textAnchor="middle" fill="currentColor" fontSize="24" fontWeight="700" fontFamily="Arial, sans-serif">aws</text>
      <path d="M15 45c10 7 24 8 34 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M45 44l5 1-3 4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Hero({ onViewProjects, resumeAvailable, resumeHref }: HeroProps) {
  const [scrollHintVisible, setScrollHintVisible] = useState(true);
  const [terminalText, setTerminalText] = useState('');
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const clusterRef = useRef<HTMLDivElement>(null);
  const terminalLines = ['> dream.learn.build();', '> deploy();', '> repeat();'];

  useEffect(() => {
    const update = () => setScrollHintVisible(window.scrollY <= heroMotion.scrollHint.hideAt);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const fullText = `${terminalLines.join('\n')}\n`;
    if (reducedMotion) {
      setTerminalText(fullText);
      return;
    }

    let playing = false;
    let timer = 0;
    let cancelled = false;
    let typedLength = 0;
    let erasing = false;

    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(tick, delay);
    };

    const tick = () => {
      if (cancelled || !playing) return;
      timer = 0;

      if (erasing) {
        typedLength -= 1;
        setTerminalText(fullText.slice(0, typedLength));
        if (typedLength <= 0) {
          erasing = false;
          schedule(heroMotion.terminal.linePause);
        } else {
          schedule(heroMotion.terminal.eraseInterval);
        }
        return;
      }

      if (typedLength >= fullText.length) {
        erasing = true;
        schedule(heroMotion.terminal.holdDuration);
        return;
      }

      const nextCharacter = fullText[typedLength];
      typedLength += 1;
      setTerminalText(fullText.slice(0, typedLength));
      schedule(nextCharacter === '\n' ? heroMotion.terminal.linePause : heroMotion.terminal.typeInterval);
    };

    const observer = new IntersectionObserver(([entry]) => {
      playing = entry.isIntersecting;
      if (playing && !timer) tick();
      else if (!playing) {
        window.clearTimeout(timer);
        timer = 0;
      }
    }, { threshold: 0.15 });

    if (section) observer.observe(section);
    else setTerminalText(fullText);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const cluster = clusterRef.current;
    const section = sectionRef.current;
    if (!cluster || !section || reducedMotion) return;
    const supportsPointerParallax = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = 0;
    let scrollFrame = 0;
    let visible = false;

    const animate = () => {
      if (!visible) {
        frame = 0;
        return;
      }
      currentX += (targetX - currentX) * heroMotion.parallax.lerp;
      currentY += (targetY - currentY) * heroMotion.parallax.lerp;
      cluster.style.setProperty('--hero-x', `${currentX * heroMotion.parallax.tileDistance}px`);
      cluster.style.setProperty('--hero-y', `${currentY * heroMotion.parallax.tileDistance}px`);
      cluster.style.setProperty('--hero-tilt-x', `${currentX * heroMotion.parallax.tiltDegrees}deg`);
      cluster.style.setProperty('--hero-tilt-y', `${currentY * -heroMotion.parallax.tiltDegrees}deg`);
      frame = window.requestAnimationFrame(animate);
    };

    const onPointer = (event: PointerEvent) => {
      if (!supportsPointerParallax || !visible || event.pointerType !== 'mouse') return;
      const rect = cluster.getBoundingClientRect();
      const x = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
      const y = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
      targetX = Math.max(-1, Math.min(1, x * 2));
      targetY = Math.max(-1, Math.min(1, y * 2));
    };

    const onScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, -rect.top / Math.max(1, window.innerHeight)));
        cluster.style.opacity = `${1 - progress * 0.42}`;
        cluster.style.setProperty('--hero-scroll-y', `${progress * heroMotion.parallax.scrollDistance}px`);
        scrollFrame = 0;
      });
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      section.classList.toggle('hero-is-visible', visible);
      if (visible && supportsPointerParallax && !frame) frame = window.requestAnimationFrame(animate);
      else if (!visible && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    }, { threshold: 0.05 });

    observer.observe(section);
    if (supportsPointerParallax) window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      section.classList.remove('hero-is-visible');
      if (supportsPointerParallax) window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(scrollFrame);
    };
  }, [reducedMotion]);

  const scrollToAbout = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section ref={sectionRef} id="home" className="hero-section" aria-labelledby="hero-name" style={HERO_MOTION_STYLE}>
      <div className="hero-dots hero-dots--top" aria-hidden="true" />
      <div className="hero-dots hero-dots--top-right" aria-hidden="true" />
      <div className="hero-dots hero-dots--bottom" aria-hidden="true" />
      <div className="hero-section__copy">
        <motion.p
          className="hero-badge"
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.badge }}
        >
          <span aria-hidden="true" />
          DEVOPS / CLOUD ENGINEERING
        </motion.p>
        <motion.h1
          id="hero-name"
          aria-label="Sowmiya S"
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.name }}
        >
          <span
            className="hero-name__typed"
            aria-hidden="true"
            style={{ animationDelay: `${heroMotion.reveal.name}s` }}
          >
            <span>Sowmiya </span><span className="hero-section__name">S</span>
          </span>
          <span
            className="hero-name__caret"
            aria-hidden="true"
            style={{ animationDelay: `${heroMotion.reveal.name + heroMotion.duration.nameType}s` }}
          />
        </motion.h1>
        <motion.p
          className="hero-section__statement"
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.statement }}
        >
          {['Build.', 'Automate.', 'Deploy.'].map((word, index) => (
            <motion.span
              key={word}
              className={word === 'Deploy.' ? 'hero-section__statement-accent' : undefined}
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: heroMotion.reveal.statement + index * heroMotion.duration.wordStagger }}
            >
              {word}
            </motion.span>
          ))}
        </motion.p>
        <motion.p
          className="hero-section__intro"
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.paragraph }}
        >
          {profile.intro}
        </motion.p>

        <motion.div
          className="hero-section__actions"
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.actions }}
        >
          <button type="button" onClick={onViewProjects} className="lime-button focus-ring">
            Explore my work <ArrowRight aria-hidden="true" />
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
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: heroMotion.duration.reveal, delay: heroMotion.reveal.trust }}
        >
          <li><Zap aria-hidden="true" /><span>DevOps Enthusiast</span></li>
          <li><Cloud aria-hidden="true" /><span>Cloud Learner</span></li>
          <li><Braces aria-hidden="true" /><span>Problem Solver</span></li>
        </motion.ul>
      </div>

      <motion.div
        ref={clusterRef}
        className="hero-visual"
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: heroMotion.duration.cluster, delay: heroMotion.reveal.cluster }}
      >
        <div className="hero-visual__glow" />
        <svg className="hero-orbit hero-orbit--one" viewBox="0 0 520 420">
          <ellipse cx="260" cy="210" rx="205" ry="85" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="6 9" />
          <g className="hero-orbit__runner">
            <circle cx="465" cy="210" r="4" fill="#c8ff4d" />
          </g>
        </svg>
        <svg className="hero-orbit hero-orbit--two" viewBox="0 0 520 420">
          <ellipse cx="260" cy="210" rx="175" ry="142" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 10" />
          <g className="hero-orbit__runner hero-orbit__runner--two">
            <circle cx="435" cy="210" r="3" fill="#efffc2" />
          </g>
        </svg>

        <svg className="hero-flow-lines" viewBox="0 0 600 520" preserveAspectRatio="none">
          <path d="M-30 410 C90 330 150 370 260 300 C360 235 430 210 630 90" />
          <path d="M-20 250 C110 210 180 175 290 220 C390 260 470 300 630 250" />
          <path d="M20 500 C160 430 250 455 360 390 C460 330 520 330 650 360" />
        </svg>

        <div className="hero-tech hero-tech--linux"><SiLinux /><span>Linux</span></div>
        <div className="hero-tech hero-tech--docker"><SiDocker /><span>Docker</span></div>
        <div className="hero-tech hero-tech--jenkins"><FaJenkins /><span>Jenkins</span></div>
        <div className="hero-tech hero-tech--aws"><AwsMark /><span>AWS</span></div>

        <div className="hero-terminal">
          <div className="hero-terminal__bar">
            <span className="hero-terminal__dot hero-terminal__dot--red" />
            <span className="hero-terminal__dot hero-terminal__dot--yellow" />
            <span className="hero-terminal__dot hero-terminal__dot--green" />
          </div>
          <pre>{terminalText}<span className="hero-terminal__cursor">_</span></pre>
        </div>

        {['spark-1','spark-2','spark-3','spark-4','spark-5','spark-6','spark-7','spark-8'].map((name) => (
          <span key={name} className={`hero-spark ${name}`} aria-hidden="true" />
        ))}
      </motion.div>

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
