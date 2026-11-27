
import Navbar from "./components/Navbar";
import CoffeeHero from "./components/CoffeeHero";
import CoffeeMenu from "./components/CoffeeMenu";
import SmoothScroll from "./components/SmoothScroll";
import CustomCursor from "./components/CustomCursor";
import CoffeeBuilder from "./components/CoffeeBuilder";
import CoffeeStory from "./components/CoffeeStory";
import CoffeeExperience3D from "./components/CoffeeExperience3D";
import Footer from "./components/Footer";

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
      <Footer />
    </main>
  );
}
