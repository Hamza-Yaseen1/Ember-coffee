"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

export function scrollToTop() {
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { duration: 1.4 });
    return;
  }

  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
}

export function pauseScroll() {
  lenisInstance?.stop();
}

export function resumeScroll() {
  lenisInstance?.start();
}

export default function SmoothScroll() {
  useEffect(() => {
    const query = window.matchMedia(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    let disposed = false;
    let teardown: (() => void) | null = null;

    async function setup() {
      if (!query.matches || disposed) return;

      const { default: LenisConstructor } = await import("lenis");

      if (disposed || !query.matches) return;

      const lenis = new LenisConstructor({
        duration: 1.2,
        smoothWheel: true,
        anchors: true,
      });

      lenisInstance = lenis;

      const update = (time: number) => {
        lenis.raf(time * 1000);
      };
      const onRefresh = () => {
        lenis.resize();
      };

      lenis.on("scroll", ScrollTrigger.update);
      ScrollTrigger.addEventListener("refresh", onRefresh);
      gsap.ticker.add(update);
      gsap.ticker.lagSmoothing(0);

      teardown = () => {
        gsap.ticker.remove(update);
        gsap.ticker.lagSmoothing(500, 33);
        ScrollTrigger.removeEventListener("refresh", onRefresh);
        lenis.destroy();
        if (lenisInstance === lenis) lenisInstance = null;
        teardown = null;
      };
    }

    function onChange() {
      teardown?.();
      void setup();
    }

    void setup();
    query.addEventListener("change", onChange);

    return () => {
      disposed = true;
      query.removeEventListener("change", onChange);
      teardown?.();
    };
  }, []);

  return null;
}
