
import Navbar from "./components/Navbar";
import CoffeeHero from "./components/CoffeeHero";
import CoffeeMenu from "./components/CoffeeMenu";
import SmoothScroll from "./components/SmoothScroll";
import CustomCursor from "./components/CustomCursor";
import CoffeeBuilder from "./components/CoffeeBuilder";
import CoffeeStory from "./components/CoffeeStory";
import CoffeeExperience3D from "./components/CoffeeExperience3D";
export default function Home() {
  return (
    <main className="bg-[#100a07]">
      <SmoothScroll />
      <CustomCursor />
      <Navbar />
      <CoffeeHero />
      <CoffeeMenu />
      <CoffeeBuilder />
      <CoffeeStory />
      <CoffeeExperience3D />

      <footer className="flex flex-col items-center justify-between gap-6 border-t border-white/10 px-6 py-10 text-white/40 md:flex-row md:px-16">
        <span className="font-serif text-3xl text-[#f5e9da]">
          ember.
        </span>

        <p className="text-xs tracking-widest">
          Crafted for the coffee curious.
        </p>

        <a href="#experience" className="text-xs uppercase tracking-widest">
          Back to top ↑
        </a>
      </footer>
    </main>
  );
}
