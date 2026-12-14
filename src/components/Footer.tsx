import Image from "next/image";
import { site, nav } from "@/data/site";
import { Asterisk } from "./Asterisk";
import { Reveal } from "./Reveal";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <>
      <section id="order" className={styles.order}>
        <div className={`container ${styles.orderInner}`}>
          <Reveal>
            <p className="label">ready when you are</p>
            <h2 className="display">
              The first cron you need is <span className="accent">&quot;coffee&quot;.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className={styles.cards}>
            <div className={styles.card}>
              <span className="label">delivery window</span>
              <code>0 9-11 * * 6,0</code>
              <p>Weekends, hourly 9–11 via LINE MAN.</p>
            </div>
            <div className={styles.card}>
              <span className="label">batch day</span>
              <code>0 9 * * 6</code>
              <p>Every Saturday, 09:00. Cold brew drops here.</p>
            </div>
            <div className={styles.card}>
              <span className="label">new beans</span>
              <code>0 10 1 * *</code>
              <p>1st of every month, 10:00.</p>
            </div>
          </Reveal>
          <Reveal delay={0.2} className={styles.ctaRow}>
            <a href={site.links.lineman} className="btn btn--blue">
              Order on LINE MAN →
            </a>
            <a href={site.links.instagram} className="btn">
              Follow on Instagram
            </a>
          </Reveal>
        </div>
        <Asterisk className={styles.bigStar} weight={40} color="var(--cron-blue)" inner="var(--ink)" />
      </section>

      <footer className={`${styles.footer} on-dark`}>
        <div className={`container ${styles.footInner}`}>
          <div>
            <Image src="/brand/wordmark.png" alt="cronjob coffee" width={1000} height={495} className={styles.mark} />
            <p className={`mono ${styles.todo}`}>{"// TODO: Have a good day."}</p>
          </div>
          <nav className={styles.links} aria-label="Footer">
            {nav.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <div className={`mono ${styles.meta}`}>
            <p>
              <span className={styles.ok}>[SUCCESS]</span> page loaded.
            </p>
            <p>© 2026 cronjob coffee · home café</p>
          </div>
        </div>
      </footer>
    </>
  );
}
