
"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import CartDrawer from "./CartDrawer";
const links = [
  { name: "Experience", href: "#experience" },
  { name: "Our Coffee", href: "#menu" },
  { name: "Build Your Coffee", href: "#coffee-builder" },
  { name: "Our Story", href: "#story" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-[60] border-b border-white/10 bg-[#100a07]/65 text-[#f5e9da] backdrop-blur-xl">
      <nav className="mx-auto flex h-20 max-w-[1800px] items-center justify-between px-6 md:px-12">

        <Link href="/" className="font-serif text-3xl tracking-tight">
          ember<span className="text-[#c58b50]">.</span>
        </Link>

        <div className="hidden items-center gap-10 md:flex">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="group relative text-xs font-medium uppercase tracking-widest text-white/70 transition-colors hover:text-white"
            >
              {link.name}
              <span className="absolute -bottom-2 left-0 h-px w-0 bg-[#c58b50] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        
<div className="flex items-center gap-3 md:gap-5">
  <a
    href="#coffee-builder"
    className="hidden items-center gap-3 rounded-full border border-white/25 px-6 py-3 text-xs uppercase tracking-widest transition-all hover:bg-[#c58b50] hover:text-black lg:flex"
  >
    Discover
    <ArrowUpRight size={16} />
  </a>

  <CartDrawer />

  <button
    className="md:hidden"
    onClick={() => setOpen(!open)}
    aria-label={open ? "Close menu" : "Open menu"}
    aria-expanded={open}
    aria-controls="mobile-menu"
  >
    {open ? <X /> : <Menu />}
  </button>
</div>

        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div
          id="mobile-menu"
          className="flex flex-col gap-8 border-t border-white/10 bg-[#100a07] px-6 py-10 md:hidden"
        >
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setOpen(false)}
              className="font-serif text-3xl"
            >
              {link.name}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
