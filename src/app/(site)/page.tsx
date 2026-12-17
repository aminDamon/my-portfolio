import { getSite } from "@/content/site";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Process from "@/components/sections/Process";
import Services from "@/components/sections/Services";
import Stack from "@/components/sections/Stack";
import Work from "@/components/sections/Work";
import Tools from "@/components/sections/Tools";
import Marquee from "@/components/ui/Marquee";

export default function Home() {
  const site = getSite();

  return (
    <main>
      <Hero dict={site} />
      <Marquee items={site.marquee} className="border-y border-line py-5" />
      <About dict={site} />
      <Services dict={site} />
      <Work dict={site} />
      <Tools />
      <Experience dict={site} />
      <Process dict={site} />
      <Stack dict={site} />
      <Contact dict={site} />
    </main>
  );
}
