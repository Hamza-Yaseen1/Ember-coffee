"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { scrollToTop } from "./SmoothScroll";

gsap.registerPlugin(ScrollTrigger);

const wordmark = ["E", "M", "B", "E", "R"];

const exploreLinks = [
  { name: "Experience", href: "#experience" },
  { name: "Our Coffee", href: "#menu" },
  { name: "Our Story", href: "#story" },
];

const createLinks = [
  { name: "Build Your Coffee", href: "#coffee-builder" },
  { name: "The Atelier", href: "#coffee-3d" },
  { name: "Checkout", href: "/checkout" },
];

export default function Footer() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            once: true,
            refreshPriority: -4,
          },
        });

        timeline
          .from("[data-footer-line]", {
            yPercent: 110,
            duration: 1.15,
            stagger: 0.11,
            ease: "power4.out",
          })
          .from(
            "[data-footer-reveal]",
            {
              opacity: 0,
              y: 24,
              duration: 0.85,
              stagger: 0.1,
              ease: "power3.out",
            },
            0.35
          )
          .from(
            "[data-footer-nav-link]",
            {
              opacity: 0,
              y: 18,
              duration: 0.7,
              stagger: 0.06,
              ease: "power3.out",
            },
            0.6
          )
          .from(
            "[data-footer-word]",
            {
              yPercent: 115,
              opacity: 0,
              rotate: 3,
              duration: 1.1,
              stagger: 0.075,
              ease: "power4.out",
            },
            0.75
          )
          .from(
            "[data-footer-glow]",
            {
              opacity: 0,
              scale: 0.85,
              duration: 1.6,
              ease: "power2.out",
            },
            0.5
          );

        const magnetCleanups: Array<() => void> = [];

        gsap.utils
          .toArray<HTMLElement>("[data-magnetic]", section)
          .forEach((element) => {
            const xTo = gsap.quickTo(element, "x", {
              duration: 0.45,
              ease: "power3.out",
            });
            const yTo = gsap.quickTo(element, "y", {
              duration: 0.45,
              ease: "power3.out",
            });

            const onMove = (event: PointerEvent) => {
              if (event.pointerType !== "mouse") return;

              const rect = element.getBoundingClientRect();
              xTo((event.clientX - rect.left - rect.width / 2) * 0.18);
              yTo((event.clientY - rect.top - rect.height / 2) * 0.22);
            };

            const onLeave = () => {
              xTo(0);
              yTo(0);
            };

            element.addEventListener("pointermove", onMove);
            element.addEventListener("pointerleave", onLeave);
            element.addEventListener("blur", onLeave);

            magnetCleanups.push(() => {
              element.removeEventListener("pointermove", onMove);
              element.removeEventListener("pointerleave", onLeave);
              element.removeEventListener("blur", onLeave);
              gsap.killTweensOf(element);
              gsap.set(element, { clearProps: "x,y" });
            });
          });

        const linkCleanups: Array<() => void> = [];

        gsap.utils
          .toArray<HTMLElement>("[data-footer-nav-link]", section)
          .forEach((element) => {
            const onEnter = () => {
              gsap.to(element, { x: 6, duration: 0.35, ease: "power3.out" });
            };
            const onLeave = () => {
              gsap.to(element, { x: 0, duration: 0.5, ease: "power3.out" });
            };

            element.addEventListener("pointerenter", onEnter);
            element.addEventListener("pointerleave", onLeave);
            element.addEventListener("focus", onEnter);
            element.addEventListener("blur", onLeave);

            linkCleanups.push(() => {
              element.removeEventListener("pointerenter", onEnter);
              element.removeEventListener("pointerleave", onLeave);
              element.removeEventListener("focus", onEnter);
              element.removeEventListener("blur", onLeave);
              gsap.killTweensOf(element);
              gsap.set(element, { clearProps: "x" });
            });
          });

        return () => {
          magnetCleanups.forEach((cleanup) => cleanup());
          linkCleanups.forEach((cleanup) => cleanup());
          timeline.scrollTrigger?.kill();
          timeline.kill();
        };
      });

      return () => media.revert();
    },
    { scope: sectionRef }
  );

  return (
    <footer
      id="footer"
      ref={sectionRef}
      className="relative isolate overflow-hidden border-t border-[#c58b50]/25 bg-[#100a07] text-[#f5e9da]"
    >
      <div
        aria-hidden="true"
        data-footer-glow
        className="pointer-events-none absolute inset-x-0 bottom-[-22%] h-[70%] bg-[radial-gradient(ellipse_at_center,rgba(197,139,80,0.16),rgba(123,63,29,0.06)_42%,transparent_68%)]"
      />

      <div className="relative mx-auto max-w-[1800px] px-6 md:px-12 lg:px-16">
        <div className="grid gap-12 pb-20 pt-24 md:grid-cols-[minmax(0,1fr)_minmax(18rem,0.55fr)] md:items-end md:gap-16 md:pb-28 md:pt-32">
          <h2 className="font-serif text-[clamp(3.1rem,8vw,9rem)] leading-[0.86] tracking-[-0.055em]">
            <span className="block overflow-hidden pb-[0.09em]">
              <span data-footer-line className="block">
                Good coffee
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.09em] md:pl-[9vw]">
              <span data-footer-line className="block">
                deserves an
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.09em] md:pl-[18vw]">
              <span data-footer-line className="block">
                encore.
              </span>
            </span>
          </h2>

          <div className="max-w-md">
            <p
              data-footer-reveal
              className="text-base leading-relaxed text-[#f5e9da]/65 md:text-lg"
            >
              Pick your roast, tune the milk, and make the next one yours.
            </p>

            <div
              data-footer-reveal
              className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5"
            >
              <Link
                href="#coffee-builder"
                data-magnetic
                className="group inline-flex items-center gap-6 rounded-full bg-[#c58b50] px-7 py-4 text-sm font-semibold text-[#100a07] transition-colors duration-300 hover:bg-[#f5e9da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c58b50] md:px-9 md:py-5"
              >
                Build your next cup
                <ArrowUpRight
                  size={18}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>

              <Link
                href="#menu"
                data-magnetic
                className="group inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-[#f5e9da]/70 transition-colors hover:text-[#f5e9da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c58b50]"
              >
                Browse the menu
                <ArrowUpRight
                  size={15}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="grid grid-cols-2 gap-x-8 gap-y-12 border-t border-white/10 py-14 md:grid-cols-[repeat(2,minmax(0,14rem))_1fr] md:gap-y-0 md:py-16"
        >
          <div>
            <h3
              data-footer-reveal
              className="mb-7 font-serif text-xl text-[#f5e9da]/90"
            >
              Explore
            </h3>
            <ul className="space-y-4">
              {exploreLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    data-footer-nav-link
                    className="group relative inline-block text-xs font-medium uppercase tracking-[0.18em] text-[#f5e9da]/55 transition-colors hover:text-[#f5e9da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c58b50]"
                  >
                    {link.name}
                    <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-[#c58b50] transition-all duration-300 group-hover:w-full group-focus-visible:w-full" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3
              data-footer-reveal
              className="mb-7 font-serif text-xl text-[#f5e9da]/90"
            >
              Create
            </h3>
            <ul className="space-y-4">
              {createLinks.map((link) => {
                const className =
                  "group relative inline-block text-xs font-medium uppercase tracking-[0.18em] text-[#f5e9da]/55 transition-colors hover:text-[#f5e9da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c58b50]";

                return (
                  <li key={link.name}>
                    {link.href.startsWith("/") ? (
                      <Link href={link.href} data-footer-nav-link className={className}>
                        {link.name}
                        <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-[#c58b50] transition-all duration-300 group-hover:w-full group-focus-visible:w-full" />
                      </Link>
                    ) : (
                      <a href={link.href} data-footer-nav-link className={className}>
                        {link.name}
                        <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-[#c58b50] transition-all duration-300 group-hover:w-full group-focus-visible:w-full" />
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="relative pb-10 pt-8 md:pb-14 md:pt-12">
          <span className="sr-only">EMBER</span>
          <div
            aria-hidden="true"
            className="flex items-end justify-center gap-[clamp(0.45rem,1.8vw,1.75rem)] font-serif text-[clamp(4.5rem,18vw,19rem)] leading-[0.74] tracking-[-0.08em]"
          >
            {wordmark.map((letter, index) => (
              <span key={`${letter}-${index}`} className="inline-block overflow-hidden pb-[0.12em]">
                <span data-footer-word className="inline-block">
                  {letter}
                </span>
              </span>
            ))}
            <span className="inline-block overflow-hidden pb-[0.12em]">
              <span data-footer-word className="inline-block text-[#c58b50]">
                .
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-6 border-t border-white/10 py-8 text-xs tracking-[0.14em] text-[#f5e9da]/40 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <span>© EMBER Coffee</span>
            <span>Crafted for the coffee curious.</span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            data-magnetic
            className="group inline-flex w-fit items-center gap-3 uppercase tracking-[0.2em] text-[#f5e9da]/60 transition-colors hover:text-[#f5e9da] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c58b50]"
          >
            Back to top
            <ArrowUp
              size={15}
              className="transition-transform duration-300 group-hover:-translate-y-1"
            />
          </button>
        </div>
      </div>
    </footer>
  );
}
