"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { categories, menu, type Category, type MenuItem } from "@/data/menu";
import { Reveal } from "./Reveal";
import styles from "./Menu.module.css";

function LabelCard({ item }: { item: MenuItem }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 200, damping: 18 });
  const glareX = useTransform(mx, [0, 1], ["0%", "100%"]);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 20 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={styles.cardWrap}
    >
      <motion.div
        className={`${styles.card} ${styles[item.band]}`}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
      >
        <header className={styles.band}>
          <Image src="/brand/wordmark.png" alt="" width={1000} height={495} className={styles.mini} />
          <code>{item.code}</code>
          {item.band === "light" && <span className={styles.limited}>limited</span>}
        </header>
        <div className={styles.body}>
          <p className="label">{item.kicker}</p>
          <h3 className={styles.name}>{item.name}</h3>
          <p className={styles.desc}>{item.desc}</p>
          <dl className={styles.specs}>
            {item.specs.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className={styles.comment}># The first cron you need is &quot;coffee&quot;.</p>
        </div>
        <footer className={styles.foot}>
          <span>{item.footer}</span>
          <span>{item.size}</span>
        </footer>
        <motion.span className={styles.glare} style={{ left: glareX }} aria-hidden />
      </motion.div>
    </motion.article>
  );
}

export function Menu() {
  const [cat, setCat] = useState<"all" | Category>("all");
  const items = menu.filter((m) => cat === "all" || m.category === cat);

  return (
    <section id="menu" className={`${styles.section} on-dark`}>
      <div className="container">
        <div className={styles.head}>
          <Reveal>
            <p className="section-index">02</p>
            <h2 className="display">The menu.</h2>
            <p className="lede" style={{ marginTop: 20 }}>
              One structure for everything we pour: brand band, product, spec list, a small message at the end.
              Blue band is the core range. Light blue means it won&apos;t be around forever.
            </p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className={styles.filters} role="tablist" aria-label="Filter menu">
              {categories.map((c) => (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={cat === c.id}
                  onClick={() => setCat(c.id)}
                  className={cat === c.id ? styles.active : undefined}
                >
                  {cat === c.id && (
                    <motion.span layoutId="filter-pill" className={styles.pill} transition={{ type: "spring", stiffness: 400, damping: 32 }} />
                  )}
                  <span className={styles.ftext}>
                    --{c.label} <small className="thai">{c.thai}</small>
                  </span>
                </button>
              ))}
            </div>
          </Reveal>
        </div>

        <motion.div layout className={styles.grid}>
          <AnimatePresence mode="popLayout">
            {items.map((m) => (
              <LabelCard key={m.id} item={m} />
            ))}
          </AnimatePresence>
        </motion.div>

        <Reveal className={styles.lineup}>
          <Image
            src="/photos/photo-lineup.jpg"
            alt="Hot cup, iced cup and a bag of Guji v2.1 beans in cronjob coffee packaging"
            width={1971}
            height={601}
            sizes="(max-width: 1300px) 100vw, 1200px"
          />
          <span className={`label ${styles.caption}`}>&gt; cronjob install guji@2.1 — fresh beans installed.</span>
        </Reveal>
      </div>
    </section>
  );
}
