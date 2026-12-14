"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import styles from "./Gallery.module.css";

const SHOTS = [
  { src: "/photos/splash.jpg", w: 1400, h: 1749, alt: "Iced latte splashing in a cronjob coffee sleeve", cap: "monday_rescue.jpg", tall: true },
  { src: "/photos/ig-menu.jpg", w: 570, h: 721, alt: "Iced cold brew with Cronny on the sleeve", cap: "~/menu", tall: true },
  { src: "/photos/photo-cup-iced.jpg", w: 954, h: 738, alt: "Hand holding an iced cronjob coffee", cap: "iced_cup.v1" },
];

/** Pinned section; vertical scroll drives a horizontal film strip. */
export function Gallery() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const strip = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);

  /* how far the strip must move so its last photo ends at the right edge */
  useEffect(() => {
    const measure = () => {
      const el = strip.current;
      if (el) setTravel(Math.max(0, el.scrollWidth - window.innerWidth + 48));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const x = useTransform(scrollYProgress, [0.05, 0.95], [0, -travel]);

  return (
    <section
      ref={ref}
      className={`${styles.section} on-dark`}
      aria-label="Gallery"
      style={{ height: reduce ? undefined : `calc(100svh + ${Math.round(travel * 1.6)}px)` }}
    >
      <div className={styles.sticky}>
        <div className={`container ${styles.head}`}>
          <p className="section-index">05</p>
          <h2 className="display">
            Freshly brewed,
            <br />
            <span className="accent">right on schedule.</span>
          </h2>
        </div>
        <motion.div ref={strip} className={styles.strip} style={{ x: reduce ? 0 : x }}>
          {SHOTS.map((s) => (
            <figure key={s.src} className={`${styles.shot} ${s.tall ? styles.tall : ""}`}>
              <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 700px) 80vw, 520px" />
              <figcaption className="mono">{s.cap}</figcaption>
            </figure>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
