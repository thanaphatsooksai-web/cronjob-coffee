import { Providers } from "@/components/Providers";
import { BootIntro } from "@/components/BootIntro";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Schedule } from "@/components/Schedule";
import { Menu } from "@/components/Menu";
import { Brew } from "@/components/Brew";
import { BlueScreen } from "@/components/BlueScreen";
import { MeetCronny } from "@/components/MeetCronny";
import { Gallery } from "@/components/Gallery";
import { Story } from "@/components/Story";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <Providers>
      <BootIntro />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Schedule />
        <Menu />
        <Brew />
        <BlueScreen />
        <MeetCronny />
        <Gallery />
        <Story />
      </main>
      <Footer />
    </Providers>
  );
}
