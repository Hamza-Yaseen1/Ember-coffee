"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Coffee = {
  name: string;
  description: string;
  price: number;
  image: string;
  background: string;
  ink: string;
  accent: string;
  note: string;
};

const coffees: Coffee[] = [
  {
    name: "Espresso",
    description: "Intense, bold and beautifully simple.",
    price: 450,
    image: "/coffee-builder/espresso.webp",
    background: "#120a07",
    ink: "#f5e9da",
    accent: "#c58b50",
    note: "The short pour",
  },
  {
    name: "Latte",
    description: "Smooth espresso with silky steamed milk.",
    price: 650,
    image: "/coffee-builder/latte.webp",
    background: "#d8c2a4",
    ink: "#2a170e",
    accent: "#8a562f",
    note: "Softened by milk",
  },
  {
    name: "Cappuccino",
    description: "Rich espresso beneath a cloud of foam.",
    price: 600,
    image: "/coffee-builder/cappuccino.webp",
    background: "#6f4027",
    ink: "#f5e9da",
    accent: "#f0c79b",
    note: "Coffee, milk and air",
  },
  {
    name: "Mocha",
    description: "A delicious harmony of coffee and chocolate.",
    price: 700,
    image: "/coffee-builder/mocha.webp",
    background: "#20110d",
    ink: "#f5e9da",
    accent: "#c58b50",
    note: "The cocoa finish",
  },
];

const pad = (value: number) => String(value).padStart(2, "0");

const formatPrice = (price: number) =>
  `Rs. ${price.toLocaleString("en-PK")}`;

const imageShapes = [
  "relative inset-auto aspect-[4/3] w-full rounded-t-[2.5rem] md:absolute md:right-[5vw] md:top-[7vh] md:h-[74vh] md:w-[38vw] md:max-w-[620px] md:rounded-t-[48%]",
  "relative inset-auto aspect-[4/3] w-full rounded-b-[2.5rem] md:absolute md:left-[6vw] md:right-auto md:top-[9vh] md:h-[72vh] md:w-[34vw] md:max-w-[560px]",
  "relative inset-auto aspect-[4/3] w-full rounded-full md:absolute md:left-1/2 md:right-auto md:top-1/2 md:h-[62vh] md:w-[62vh] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-full",
  "relative inset-auto aspect-[4/3] w-full rounded-tr-[2.5rem] rounded-bl-[2.5rem] md:absolute md:right-[7vw] md:top-[13vh] md:h-[68vh] md:w-[40vw] md:max-w-[640px] md:rounded-tr-[50%] md:rounded-bl-[36%]",
];

const copyShapes = [
  "md:absolute md:bottom-[9vh] md:left-[5vw] md:w-[62%] md:text-left",
  "md:absolute md:bottom-[10vh] md:right-[5vw] md:w-[50%] md:text-right",
  "md:absolute md:left-[5vw] md:top-[13vh] md:w-[48%] md:text-left",
  "md:absolute md:bottom-[11vh] md:left-[6vw] md:w-[56%] md:text-left",
];

function ShowcaseImage({
  coffee,
  className,
}: {
  coffee: Coffee;
  className: string;
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="coffee-menu-image-layer">
        <Image
          src={coffee.image}
          alt={`${coffee.name} coffee from Ember`}
          fill
          sizes="(max-width: 767px) 90vw, (max-width: 1200px) 40vw, 42vw"
          className="object-cover"
          loading="lazy"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
    </div>
  );
}

export default function CoffeeMenu() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const applyProgress = useCallback((progress: number) => {
    const clamped = Math.max(0, Math.min(1, progress));
    const frame = Math.round(clamped * (coffees.length - 1));

    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${clamped})`;
    }

    setActive((current) => (current === frame ? current : frame));
  }, []);

  useEffect(() => {
    const track = trackRef.current;

    if (!track) return;

    let frame = 0;

    function readProgress() {
      const max = track!.scrollWidth - track!.clientWidth;
      applyProgress(max > 0 ? track!.scrollLeft / max : 0);
    }

    function onScroll() {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        readProgress();
      });
    }

    readProgress();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", readProgress);

    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", readProgress);

      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [applyProgress]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      const stage = stageRef.current;

      if (!section || !viewport || !track || !stage) return;

      const media = gsap.matchMedia();

      media.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          section.dataset.pinned = "true";

          const distance = () =>
            Math.max(1, track.scrollWidth - viewport.clientWidth);

          const showcase = gsap.timeline({
            scrollTrigger: {
              id: "menu-horizontal",
              trigger: section,
              start: "top top",
              end: () => `+=${distance() * 1.15}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              refreshPriority: -1,
              onUpdate: (self) => applyProgress(self.progress),
            },
          });

          showcase.to(
            track,
            {
              x: () => -distance(),
              duration: coffees.length - 1,
              ease: "none",
            },
            0
          );

          coffees.slice(1).forEach((coffee, index) => {
            showcase.to(
              stage,
              {
                backgroundColor: coffee.background,
                duration: 1,
                ease: "none",
              },
              index
            );
          });

          gsap.utils
            .toArray<HTMLElement>(".coffee-menu-panel", section)
            .forEach((panel) => {
              const layer = panel.querySelector<HTMLElement>(
                ".coffee-menu-image-layer"
              );

              if (!layer) return;

              gsap.fromTo(
                layer,
                { xPercent: -6 },
                {
                  xPercent: 6,
                  ease: "none",
                  scrollTrigger: {
                    trigger: panel,
                    containerAnimation: showcase,
                    start: "left right",
                    end: "right left",
                    scrub: true,
                    invalidateOnRefresh: true,
                  },
                }
              );
            });

          return () => {
            delete section.dataset.pinned;

            gsap.set(track, { clearProps: "transform" });
            gsap.set(stage, { backgroundColor: coffees[0].background });
          };
        }
      );

      return () => media.revert();
    },
    { scope: sectionRef }
  );

  function customize(coffee: Coffee) {
    window.dispatchEvent(
      new CustomEvent<string>("ember:select-coffee", {
        detail: coffee.name,
      })
    );
  }

  return (
    <section
      id="menu"
      ref={sectionRef}
      className="coffee-menu relative isolate bg-[#120a07] text-[#f5e9da]"
    >
      <h2 className="sr-only">Our coffee collection</h2>

      <div
        ref={stageRef}
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{ backgroundColor: coffees[0].background }}
      />

      <div
        ref={viewportRef}
        className="relative h-auto w-full overflow-visible md:h-dvh md:overflow-hidden"
      >
        <div
          ref={trackRef}
          aria-label="Coffee collection"
          tabIndex={0}
          className="coffee-menu-track focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#c58b50]"
        >
          {coffees.map((coffee, index) => {
            const titleClass =
              coffee.name === "Cappuccino"
                ? "text-[13vw] md:text-[8vw]"
                : "text-[16vw] md:text-[10.5vw]";

            return (
              <article
                key={coffee.name}
                className="coffee-menu-panel relative flex min-h-[36rem] w-full shrink-0 flex-col overflow-hidden border-b border-white/10 px-6 pb-16 pt-24 text-[var(--coffee-ink)] last:border-b-0 md:h-dvh md:min-h-0 md:border-b-0 md:px-12 md:pb-14 md:pt-28 lg:px-20"
                style={
                  {
                    "--panel-bg": coffee.background,
                    "--coffee-ink": coffee.ink,
                    "--coffee-accent": coffee.accent,
                  } as CSSProperties
                }
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-[5vh] font-serif text-[30vw] leading-none opacity-[0.045] md:text-[19vw] ${
                    index === 1
                      ? "left-auto right-[3vw]"
                      : "left-[3vw] md:left-[2vw]"
                  }`}
                >
                  {pad(index + 1)}
                </span>

                <div className="relative z-20 flex items-center justify-between text-[10px] uppercase tracking-[0.35em] opacity-70">
                  <span>
                    {pad(index + 1)} / {pad(coffees.length)}
                  </span>
                  <span>Ember — Coffee</span>
                </div>

                <div className="relative flex flex-1 flex-col md:block">
                  <ShowcaseImage
                    coffee={coffee}
                    className={imageShapes[index]}
                  />

                  <div
                    className={`relative z-20 w-full pt-8 md:pt-0 ${copyShapes[index]}`}
                  >
                    <p className="mb-4 text-[10px] uppercase tracking-[0.45em] text-[var(--coffee-accent)]">
                      {coffee.note}
                    </p>

                    <h3
                      className={`font-serif leading-[0.82] tracking-[-0.05em] ${titleClass}`}
                    >
                      {coffee.name}
                    </h3>

                    <p
                      className={`mt-5 max-w-sm text-sm leading-relaxed opacity-75 md:text-base ${
                        index === 1 ? "md:ml-auto" : ""
                      }`}
                    >
                      {coffee.description}
                    </p>

                    <div
                      className={`mt-8 flex flex-wrap items-center gap-x-8 gap-y-5 ${
                        index === 1 ? "md:justify-end" : ""
                      }`}
                    >
                      <p className="font-serif text-3xl md:text-4xl">
                        {formatPrice(coffee.price)}
                      </p>

                      <a
                        href="#coffee-builder"
                        onClick={() => customize(coffee)}
                        aria-label={`Customize ${coffee.name}`}
                        className="group inline-flex min-h-11 items-center gap-4 rounded-full border border-[var(--coffee-accent)] px-6 py-3.5 text-[10px] uppercase tracking-[0.3em] transition-colors duration-300 hover:bg-[var(--coffee-accent)] hover:text-[#100a07]"
                      >
                        Customize
                        <ArrowUpRight
                          size={17}
                          className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 hidden md:block"
        style={{ color: coffees[active].ink }}
      >
        <div className="mx-auto max-w-[1800px] px-6 pb-6 md:px-12 lg:px-20">
          <div className="flex items-end justify-between gap-6">
            <div className="flex items-center gap-3">
              {coffees.map((coffee, index) => (
                <span
                  key={coffee.name}
                  className={`h-1.5 w-6 transition-opacity duration-300 ${
                    active === index ? "opacity-100" : "opacity-25"
                  }`}
                  style={{ backgroundColor: coffee.accent }}
                />
              ))}
            </div>

            <p className="hidden text-[10px] uppercase tracking-[0.4em] opacity-65 md:block">
              Scroll to explore
            </p>

            <p className="text-[10px] uppercase tracking-[0.4em] opacity-65 md:hidden">
              Swipe to explore
            </p>

            <div className="flex items-baseline gap-2 font-serif">
              <span className="text-3xl">{pad(active + 1)}</span>
              <span className="text-xs opacity-60">
                / {pad(coffees.length)}
              </span>
            </div>
          </div>

          <div className="mt-5 h-px w-full bg-current opacity-20">
            <div
              ref={progressRef}
              className="h-full w-full origin-left scale-x-0"
              style={{ backgroundColor: coffees[active].accent }}
            />
          </div>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {coffees[active].name}, {active + 1} of {coffees.length}
      </span>
    </section>
  );
}
