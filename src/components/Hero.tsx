"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { site } from "@/data/site";
import { Asterisk } from "./Asterisk";
import { Cronny } from "./Cronny";
import styles from "./Hero.module.css";

const COMMAND = "cronjob --run coffee";

function TypedCommand() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const done = reduce || n >= COMMAND.length;

  useEffect(() => {
    if (reduce) return;
    let i = 0;
    let id: ReturnType<typeof setInterval>;
    const start = setTimeout(() => {
      id = setInterval(() => {
        i += 1;
        setN(i);
        if (i >= COMMAND.length) clearInterval(id);
      }, 55);
    }, 1900);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [reduce]);

  return (
    <div className={styles.term} aria-label={`${COMMAND}. Success: coffee is on its way.`}>
      <p>
        <span className={styles.prompt}>&gt;</span> {reduce ? COMMAND : COMMAND.slice(0, n)}
        {!done && <span className={styles.caret} />}
      </p>
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={done ? { opacity: 1, y: 0 } : undefined}
        transition={{ delay: 0.25, duration: 0.4 }}
      >
        <mark>[SUCCESS]</mark> Coffee is on its way.
        {done && <span className={styles.caret} />}
      </motion.p>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  /* scroll: flower spins, cup drifts */
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const spin = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const cupY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  /* pointer parallax on the visual */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 90, damping: 18 });
  const smy = useSpring(my, { stiffness: 90, damping: 18 });
  const rotY = useTransform(smx, [-1, 1], [-9, 9]);
  const rotX = useTransform(smy, [-1, 1], [7, -7]);
  const flowerX = useTransform(smx, [-1, 1], [-26, 26]);
  const flowerY = useTransform(smy, [-1, 1], [-20, 20]);
  const pillX = useTransform(smx, [-1, 1], [18, -18]);

  const onMove = (e: React.PointerEvent) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  const rise = (d: number) => ({
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: d, duration: 0.8, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section id="top" ref={ref} className={`${styles.hero} on-dark`} onPointerMove={onMove}>
      <div className={styles.grain} aria-hidden />

      <div className={`container ${styles.grid}`}>
        <motion.div className={styles.copy} style={{ y: reduce ? 0 : copyY }}>
          <motion.p className={`label ${styles.kicker}`} {...rise(0.9)}>
            home café · brewed on schedule
          </motion.p>

          <motion.div className={styles.wordmark} {...rise(1.0)}>
            <Image
              src="/brand/wordmark.png"
              alt="cronjob coffee"
              width={1000}
              height={495}
              priority
              sizes="(max-width: 900px) 80vw, 520px"
            />
          </motion.div>

          <motion.h1 className={styles.slogan} {...rise(1.15)}>
            <span className="tag">&lt;h1&gt;</span>
            The first cron you need is <span className="accent">&quot;coffee&quot;</span>.
            <span className="tag">&lt;/h1&gt;</span>
          </motion.h1>

          <motion.p className={`thai ${styles.thai}`} {...rise(1.25)}>
            กาแฟดี ที่ตรงเวลา
          </motion.p>

          <motion.div {...rise(1.35)}>
            <TypedCommand />
          </motion.div>

          <motion.div className={styles.ctas} {...rise(1.5)}>
            <a href={site.links.lineman} className="btn">
              Order on LINE MAN <span aria-hidden>→</span>
            </a>
            <a href="#menu" className="btn btn--ghost">
              See the menu
            </a>
          </motion.div>
        </motion.div>

        <div className={styles.visual}>
          <motion.div
            className={styles.flower}
            style={{ rotate: reduce ? 0 : spin, x: flowerX, y: flowerY }}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.8, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <Asterisk weight={40} color="var(--light-blue)" inner="var(--deep-blue)" />
          </motion.div>

          <motion.div
            className={styles.cup}
            style={{ rotateX: rotX, rotateY: rotY, y: reduce ? 0 : cupY }}
            initial={{ opacity: 0, y: 80, rotate: 6 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ delay: 1.0, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          >
            {site.media.heroLoop ? (
              <video src={site.media.heroLoop} autoPlay muted loop playsInline poster="/photos/cup-hand.png" />
            ) : (
              <Image
                src="/photos/cup-hand.png"
                alt="An iced cronjob coffee cold brew in a blue sleeve with Cronny on it"
                width={1200}
                height={1200}
                priority
                sizes="(max-width: 900px) 90vw, 620px"
              />
            )}
          </motion.div>

          <motion.div
            className={styles.pillFloat}
            style={{ x: pillX }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.6, type: "spring", stiffness: 260, damping: 18 }}
          >
            <span className="cron-pill">
              <b>0 9 * * 6</b> sat 09:00
            </span>
          </motion.div>

          <motion.div
            className={styles.cronny}
            initial={{ opacity: 0, y: 120 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.8, type: "spring", stiffness: 140, damping: 14 }}
          >
            <Cronny priority />
            <span className={`label ${styles.hint}`}>psst — click me</span>
          </motion.div>
        </div>
      </div>

      <a href="#schedule" className={styles.scroll}>
        <span className="mono">{"// scroll"}</span>
        <motion.span
          animate={reduce ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          aria-hidden
        >
          ↓
        </motion.span>
      </a>
    </section>
  );
}
