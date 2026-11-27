
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      !window.matchMedia("(pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const element = cursor.current;
    if (!element) return;

    const xTo = gsap.quickTo(element, "x", {
      duration: 0.3,
      ease: "power3",
    });

    const yTo = gsap.quickTo(element, "y", {
      duration: 0.3,
      ease: "power3",
    });

    const move = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);

      const interactive =
        e.target instanceof Element &&
        e.target.closest("a, button");

      gsap.to(element, {
        opacity: 1,
        scale: interactive ? 1.8 : 1,
        duration: 0.2,
        overwrite: "auto",
      });
    };

    const hide = () => gsap.set(element, { opacity: 0 });

    window.addEventListener("mousemove", move);
    document.documentElement.addEventListener("mouseleave", hide);

    return () => {
      window.removeEventListener("mousemove", move);
      document.documentElement.removeEventListener("mouseleave", hide);
      gsap.killTweensOf(element);
    };
  }, []);

  return (
    <div
      ref={cursor}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] hidden opacity-0 md:block"
    >
      <div className="size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#c58b50]/70" />
    </div>
  );
}
