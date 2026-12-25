/**
 * Site-wide copy and links.
 * Locked by the CI: name (lowercase in mark), slogan, 0 9 * * 6 founding ritual.
 * TODO(owner): swap the placeholder links below for the real ones.
 */
export const site = {
  name: "cronjob coffee",
  slogan: 'The first cron you need is "coffee".',
  description:
    "A programmer's home-brew side project that grew into a real coffee business. Brewed on schedule, delivered through LINE MAN.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://cronjob-coffee.vercel.app",

  /** The founding ritual — every Saturday at 09:00. */
  ritual: "0 9 * * 6",

  links: {
    lineman: "#order", // TODO: LINE MAN store URL
    instagram: "#order", // TODO: Instagram profile URL
  },

  /**
   * Optional motion assets (e.g. generated in Higgsfield — see docs/HIGGSFIELD.md).
   * Drop the files into /public/media and set the paths here; components fall
   * back to the still images when these are null.
   */
  media: {
    heroLoop: null as string | null, // e.g. "/media/cronny-delivering.mp4"
    cronnyLoop: null as string | null, // e.g. "/media/cronny-3d-turn.mp4"
  },
} as const;

export const nav = [
  { href: "#schedule", label: "Schedule" },
  { href: "#menu", label: "Menu" },
  { href: "#brew", label: "Brew" },
  { href: "#cronny", label: "Cronny" },
  { href: "#story", label: "Story" },
] as const;
