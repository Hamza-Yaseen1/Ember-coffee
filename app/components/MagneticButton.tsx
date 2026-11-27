
"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";

export default function MagneticButton({
  children,
  href,
}: {
  children: React.ReactNode;
  href: string;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  return (
    <a
      ref={ref}
      href={href}
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) return;

        const rect = e.currentTarget.getBoundingClientRect();

        gsap.to(ref.current, {
          x: (e.clientX - rect.left - rect.width / 2) * 0.2,
          y: (e.clientY - rect.top - rect.height / 2) * 0.2,
          duration: 0.4,
          overwrite: "auto",
        });
      }}
      onPointerLeave={() => {
        gsap.to(ref.current, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "elastic.out(1, 0.4)",
          overwrite: "auto",
        });
      }}
      className="inline-flex w-fit items-center gap-6 rounded-full bg-[#c58b50] px-8 py-4 text-sm font-semibold text-[#100a07] transition-colors hover:bg-[#f5e9da]"
    >
      {children}
      <ArrowUpRight size={18} />
    </a>
  );
}
