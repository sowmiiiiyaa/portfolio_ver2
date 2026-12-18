import { motion } from 'framer-motion';
import { technicalGrowth } from '@/data/siteData';

export function LearningJourney() {
  return (
    <section id="journey" className="section-shell">
      <div className="technical-growth">
        <div className="technical-growth__heading">
          <p className="eyebrow">Learning path</p>
          <h2>Technical Growth</h2>
        </div>

        <motion.div
          className="technical-growth__focus"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
        >
          <div className="technical-growth__focus-copy">
            <p className="technical-growth__label">Current Focus</p>
            <div className="technical-growth__focus-title">
              <h3>{technicalGrowth.currentFocus.name}</h3>
              <span className="technical-growth__status">{technicalGrowth.currentFocus.status}</span>
            </div>
            <p>{technicalGrowth.currentFocus.description}</p>
          </div>
          <technicalGrowth.currentFocus.icon className="technical-growth__focus-icon" aria-hidden="true" />
        </motion.div>

        <div className="technical-growth__experience">
          <h3>Technologies I&apos;ve Worked With</h3>
          <div className="technical-growth__grid">
            {technicalGrowth.technologies.map((technology, index) => (
              <motion.article
                key={technology.name}
                className="technical-growth__technology"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
              >
                <technology.icon className="technical-growth__technology-icon" aria-hidden="true" />
                <h4>{technology.name}</h4>
                <p>{technology.description}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
