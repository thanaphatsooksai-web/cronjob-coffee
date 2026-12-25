/** GitHub Pages has no image optimizer: serve the original file under the base path. */
export default function pagesImageLoader({ src }: { src: string }) {
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${src}`;
}
