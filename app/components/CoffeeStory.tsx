"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const chapters = [
  {
    name: "Origin",
    number: "01",
    image: "/coffee-story/origin.webp",
    alt: "Coffee beans at the beginning of their journey",
    title: "It begins in the soil.",
    body: "Before there is a cup, there is a place. We trace every lot back to the hills where it grew, where shade, rain and altitude shape the character of the bean.",
    detail: "High grown · Traceable lots",
    caption: "Earth / The first flavor",
  },
  {
    name: "Harvest",
    number: "02",
    image: "/coffee-story/harvest.webp",
    alt: "Freshly harvested coffee cherries",
    title: "Picked at their peak.",
    body: "Ripeness cannot be rushed. Cherries are selected by hand and processed with care, protecting the sweetness that later becomes caramel, fruit and cocoa.",
    detail: "Hand selected · Sun dried",
    caption: "Fruit / The patient choice",
  },
  {
    name: "Roast",
    number: "03",
    image: "/coffee-story/roast.webp",
    alt: "Coffee roasting over open heat",
    title: "Heat becomes flavor.",
    body: "Roasting is translation. We follow the sound, smell and color of each batch, stopping exactly where acidity, body and sweetness fall into balance.",
    detail: "Small batch · Profiled by ear",
    caption: "Fire / The turning point",
  },
  {
    name: "Brew",
    number: "04",
    image: "/coffee-story/brew.webp",
    alt: "A freshly brewed cup of coffee",
    title: "The ember in your hands.",
    body: "Water meets coffee, and the long journey becomes a single moment. What remains is warmth, aroma and a reason to slow down before the first sip.",
    detail: "Freshly ground · Poured with care",
    caption: "Cup / The quiet finish",
  },
];

export default function CoffeeStory() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;

      if (!section) return;

      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const chapters = gsap.utils.toArray<HTMLElement>(
          "[data-story-chapter]",
          section
        );
        const reveals = gsap.utils.toArray<HTMLElement>(
          "[data-story-reveal]",
          section
        );
        const copyGroups = gsap.utils.toArray<HTMLElement>(
          "[data-story-copy]",
          section
        );
        const headingBits = gsap.utils.toArray<HTMLElement>(
          "[data-story-heading]",
          section
        );
        const desktopNodes = gsap.utils.toArray<HTMLElement>(
          "[data-story-node]",
          section
        );
        const mobileNodes = gsap.utils.toArray<HTMLElement>(
          "[data-story-mobile-node]",
          section
        );

        gsap.from(headingBits, {
          opacity: 0,
          y: 28,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 72%",
            once: true,
            refreshPriority: -2,
          },
        });

        gsap.fromTo(
          "[data-story-timeline-x]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-story-chapters]",
              start: "top 78%",
              end: "bottom 72%",
              scrub: 0.5,
              invalidateOnRefresh: true,
              refreshPriority: -2,
            },
          }
        );

        gsap.fromTo(
          "[data-story-timeline-y]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-story-chapters]",
              start: "top 70%",
              end: "bottom 75%",
              scrub: 0.5,
              invalidateOnRefresh: true,
              refreshPriority: -2,
            },
          }
        );

        reveals.forEach((reveal) => {
          const parallax = reveal.querySelector<HTMLElement>(
            "[data-story-parallax]"
          );

          gsap.fromTo(
            reveal,
            {
              opacity: 0,
              y: 56,
              clipPath: "inset(0% 0% 12% 0%)",
            },
            {
              opacity: 1,
              y: 0,
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: reveal,
                start: "top 82%",
                once: true,
                refreshPriority: -2,
              },
            }
          );

          if (parallax) {
            gsap.fromTo(
              parallax,
              { yPercent: -5 },
              {
                yPercent: 5,
                ease: "none",
                scrollTrigger: {
                  trigger: reveal,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                  invalidateOnRefresh: true,
                  refreshPriority: -2,
                },
              }
            );
          }
        });

        copyGroups.forEach((group) => {
          gsap.from(Array.from(group.children), {
            opacity: 0,
            y: 26,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: {
              trigger: group,
              start: "top 82%",
              once: true,
              refreshPriority: -2,
            },
          });
        });

        chapters.forEach((chapter, index) => {
          const nodes = [desktopNodes[index], mobileNodes[index]].filter(
            (node): node is HTMLElement => Boolean(node)
          );

          gsap.fromTo(
            nodes,
            {
              scale: 0.65,
              backgroundColor: "#100a07",
              borderColor: "rgba(197, 139, 80, 0.35)",
            },
            {
              scale: 1,
              backgroundColor: "#c58b50",
              borderColor: "#c58b50",
              duration: 0.45,
              ease: "power2.out",
              scrollTrigger: {
                trigger: chapter,
                start: "top 70%",
                toggleActions: "play none none reverse",
                refreshPriority: -2,
              },
            }
          );
        });
      });

      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#100a07] px-6 py-28 text-[#f5e9da] md:px-16 md:py-40"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-[40rem] w-[40rem] rounded-full bg-[#c58b50]/[0.07] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-20%] top-[45%] h-[35rem] w-[35rem] rounded-full bg-[#7b3f1d]/[0.08] blur-[150px]"
      />

      <div className="relative mx-auto max-w-[1500px]">
        <header className="max-w-6xl">
          <p
            data-story-heading
            className="mb-8 text-[11px] font-medium uppercase tracking-[0.45em] text-[#c58b50]"
          >
            The Ember Story — 03
          </p>

          <h2
            aria-label="From Earth to Ember."
            className="font-serif text-6xl leading-[0.92] tracking-tight md:text-8xl lg:text-[8.5rem]"
          >
            <span data-story-heading className="block">
              From Earth
            </span>
            <span data-story-heading className="block italic text-[#c58b50]">
              to Ember.
            </span>
          </h2>

          <p
            data-story-heading
            className="mt-10 max-w-xl text-sm leading-8 text-white/55 md:text-base"
          >
            Four chapters between the ground and the cup. Follow the journey
            that turns a small red fruit into something worth slowing down for.
          </p>
        </header>

        <div
          aria-hidden="true"
          className="relative mt-16 grid grid-cols-4 lg:hidden"
        >
          <div className="absolute left-[12.5%] right-[12.5%] top-1.5 h-px bg-white/10">
            <div
              data-story-timeline-x
              className="h-full w-full origin-left scale-x-0 bg-[#c58b50]"
            />
          </div>

          {chapters.map((chapter) => (
            <div
              key={chapter.name}
              className="relative flex flex-col items-center gap-4"
            >
              <span
                data-story-mobile-node
                className="h-3.5 w-3.5 rounded-full border border-[#c58b50] bg-[#100a07]"
              />
              <span className="text-[10px] uppercase tracking-[0.28em] text-white/35">
                {chapter.name}
              </span>
            </div>
          ))}
        </div>

        <div data-story-chapters className="relative mt-20 lg:mt-28">
          <div
            aria-hidden="true"
            className="absolute bottom-24 left-2 top-8 hidden w-px bg-white/10 lg:block"
          >
            <div
              data-story-timeline-y
              className="h-full w-full origin-top scale-y-0 bg-gradient-to-b from-[#c58b50] via-[#c58b50] to-[#f5e9da]/30"
            />
          </div>

          {chapters.map((chapter, index) => {
            const reversed = index % 2 === 1;

            return (
              <article
                key={chapter.name}
                data-story-chapter
                className="relative grid gap-8 border-t border-white/10 py-16 first:border-t-0 first:pt-0 lg:grid-cols-[3rem_minmax(0,1fr)] lg:gap-12 lg:py-28"
              >
                <div className="hidden lg:block">
                  <span
                    data-story-node
                    className="relative z-10 mt-1 block h-4 w-4 rounded-full border border-[#c58b50] bg-[#100a07]"
                  />
                  <span className="mt-5 block font-serif text-xl text-white/25">
                    {chapter.number}
                  </span>
                </div>

                <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
                  <figure
                    data-story-reveal
                    className={`relative aspect-[4/3] overflow-hidden bg-[#21130d] ${
                      reversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div
                      data-story-parallax
                      className="absolute -inset-y-[7%] inset-x-0 will-change-transform"
                    >
                      <Image
                        src={chapter.image}
                        alt={chapter.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 46vw"
                        loading="lazy"
                        decoding="async"
                        className="object-cover"
                      />
                    </div>

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100a07]/80 via-transparent to-[#100a07]/10" />

                    <figcaption className="absolute bottom-5 left-6 text-[10px] uppercase tracking-[0.35em] text-white/55">
                      {chapter.caption}
                    </figcaption>
                  </figure>

                  <div
                    data-story-copy
                    className={reversed ? "lg:order-1" : "lg:order-2"}
                  >
                    <p className="mb-7 text-[11px] font-medium uppercase tracking-[0.42em] text-[#c58b50]">
                      {chapter.number} — {chapter.name}
                    </p>

                    <h3 className="font-serif text-4xl leading-[1.08] tracking-tight md:text-6xl">
                      {chapter.title}
                    </h3>

                    <p className="mt-8 max-w-xl text-sm leading-8 text-white/55 md:text-base">
                      {chapter.body}
                    </p>

                    <div className="mt-10 flex items-center gap-5 border-t border-white/10 pt-6">
                      <span className="h-px w-10 shrink-0 bg-[#c58b50]" />
                      <span className="text-[11px] uppercase tracking-[0.3em] text-white/40">
                        {chapter.detail}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
