import { motion } from 'framer-motion';
import { skills } from '@/data/siteData';

export function Skills() {
  const categories = Array.from(new Set(skills.map((skill) => skill.category)));

  return (
    <section id="skills" className="section-shell py-6 md:py-7">
      <div className="space-y-5">
        <div className="max-w-3xl space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.35em] text-cyanGlow/80">Skills</p>
          <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">Tools in my stack.</h2>
        </div>

        <div className="space-y-5">
          {categories.map((category) => (
            <div key={category} className="space-y-2">
              <h3 className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-slate-300">{category}</h3>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-4">
                {skills.filter((skill) => skill.category === category).map((skill, index) => (
                  <motion.article
                    key={skill.name}
                    className="group rounded-[1.35rem] border border-white/10 bg-white/5 p-3.5 shadow-softGlow transition hover:-translate-y-0.5 hover:border-electric/35 hover:bg-electric/10"
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: index * 0.03 }}
                    whileHover={{ scale: 1.01 }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-midnight-900/80 text-xl text-cyanGlow shadow-glow transition group-hover:border-electric/30 group-hover:text-white">
                        <skill.icon />
                      </div>
                      {skill.badge ? <span className="skill-badge">{skill.badge}</span> : null}
                    </div>
                    <h3 className="mt-3 font-display text-lg font-semibold text-white">{skill.name}</h3>
                    <p className="mt-2 text-sm leading-5 text-slate-300">{skill.description}</p>
                  </motion.article>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}