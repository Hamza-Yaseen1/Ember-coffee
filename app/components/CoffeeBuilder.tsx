
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowUpRight,
  Minus,
  Plus,
  ShoppingBag,
  Check,
} from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const coffees = [
  {
    name: "Espresso",
    price: 450,
    image: "/coffee-builder/espresso.webp",
    description: "Intense, bold and beautifully simple.",
  },
  {
    name: "Latte",
    price: 650,
    image: "/coffee-builder/latte.webp",
    description: "Smooth espresso with silky steamed milk.",
  },
  {
    name: "Cappuccino",
    price: 600,
    image: "/coffee-builder/cappuccino.webp",
    description: "Rich espresso beneath a cloud of foam.",
  },
  {
    name: "Mocha",
    price: 700,
    image: "/coffee-builder/mocha.webp",
    description: "A delicious harmony of coffee and chocolate.",
  },
];

const sizes = [
  { name: "Small", volume: "150ml", price: -100, scale: 0.9 },
  { name: "Medium", volume: "250ml", price: 0, scale: 1 },
  { name: "Large", volume: "350ml", price: 150, scale: 1.12 },
];

const strengths = ["Mild", "Balanced", "Strong"];

export default function CoffeeBuilder() {
  const [selected, setSelected] = useState(1);
  const [size, setSize] = useState(1);
  const [strength, setStrength] = useState("Balanced");
  const [milk, setMilk] = useState("Whole Milk");
  const [sugar, setSugar] = useState(1);
  const [added, setAdded] = useState(false);

  const imageRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const coffee = coffees[selected];

  useEffect(() => {
    function handleSelect(event: Event) {
      const name = (event as CustomEvent<string>).detail;
      const index = coffees.findIndex((item) => item.name === name);

      if (index === -1) return;

      setSelected(index);
      setAdded(false);
    }

    window.addEventListener("ember:select-coffee", handleSelect);

    return () => {
      window.removeEventListener("ember:select-coffee", handleSelect);
    };
  }, []);

  const price =
    coffee.price +
    sizes[size].price +
    (milk === "Oat Milk" ? 100 : 0) +
    (strength === "Strong" ? 50 : 0);

  useGSAP(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    gsap.from("[data-builder-reveal]", {
      opacity: 0,
      y: 28,
      duration: 0.8,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 80%",
        once: true,
      },
    });
  }, { scope: sectionRef });

  useGSAP(
    () => {
      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) return;

      gsap.fromTo(
        imageRef.current,
        {
          opacity: 0,
          scale: 1.08,
        },
        {
          opacity: 1,
          scale: 1,
          duration: 0.7,
          ease: "power3.out",
        }
      );
    },
    {
      scope: sectionRef,
      dependencies: [selected],
      revertOnUpdate: true,
    }
  );

  function addToCart() {
    const order = {
      id: crypto.randomUUID(),
      coffee: coffee.name,
      size: sizes[size].name,
      strength,
      milk,
      sugar,
      price,
      quantity: 1,
      image: coffee.image,
    };

    try {
      const cart = JSON.parse(
        localStorage.getItem("ember-cart") || "[]"
      );

      localStorage.setItem(
        "ember-cart",
        JSON.stringify([...cart, order])
      );

      window.dispatchEvent(new Event("cart-updated"));
      setAdded(true);
    } catch {
      alert("Unable to save your coffee. Please try again.");
    }
  }

  function resetConfirmation() {
    setAdded(false);
  }

  const optionClass = (active: boolean) =>
    `rounded-full border px-5 py-3 text-xs font-medium
    transition-all duration-300 ${
      active
        ? "border-[#c58b50] bg-[#c58b50] text-[#100a07]"
        : "border-white/15 text-white/60 hover:border-[#c58b50]"
    }`;

  return (
    <section
      id="coffee-builder"
      ref={sectionRef}
      className="bg-[#100a07] px-6 py-24 text-[#f5e9da] md:px-16 md:py-32"
    >
      <div className="mx-auto max-w-[1500px]">

        {/* Section heading */}
        <div data-builder-reveal className="mb-16">
          <p className="mb-5 text-xs uppercase tracking-[0.4em] text-[#c58b50]">
            The Ember Lab — 02
          </p>

          <h2 className="font-serif text-6xl leading-none md:text-8xl">
            Make it{" "}
            <span className="italic text-[#c58b50]">
              yours.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-relaxed text-white/50">
            Your coffee. Your rules. Create a cup that
            tastes exactly the way you like it.
          </p>
        </div>

        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-20">

          {/* Product preview */}
          <div className="relative overflow-hidden rounded-sm bg-[#21130d] lg:sticky lg:top-28">

            <div className="relative aspect-square overflow-hidden">

              <div
                ref={imageRef}
                className="absolute inset-0"
              >
                <div
                  className="relative h-full w-full transition-transform duration-700 ease-out"
                  style={{
                    transform: `scale(${sizes[size].scale})`,
                  }}
                >
                  <Image
                    key={coffee.image}
                    src={coffee.image}
                    alt={coffee.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/20" />

              <span className="absolute left-6 top-6 text-xs tracking-[0.3em] text-white/60">
                0{selected + 1} / 04
              </span>

              <div className="absolute bottom-8 left-8 right-8">
                <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
                  Your signature brew
                </p>

                <h3 className="font-serif text-5xl md:text-6xl">
                  {coffee.name}
                </h3>

                <p className="mt-3 text-sm text-white/60">
                  {coffee.description}
                </p>
              </div>
            </div>

            {/* Image thumbnails */}
            <div className="grid grid-cols-4 gap-2 p-3">
              {coffees.map((item, index) => (
                <button
                  key={item.name}
                  aria-label={`Select ${item.name}`}
                  aria-pressed={selected === index}
                  onClick={() => {
                    setSelected(index);
                    resetConfirmation();
                  }}
                  className={`relative aspect-square overflow-hidden border-2 transition-all ${
                    selected === index
                      ? "border-[#c58b50]"
                      : "border-transparent opacity-50 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="150px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Customization controls */}
          <div data-builder-reveal className="space-y-9">

            {/* Coffee type */}
            <div>
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-white/40">
                01 — Choose your coffee
              </p>

              <div className="flex flex-wrap gap-3">
                {coffees.map((item, index) => (
                  <button
                    key={item.name}
                    aria-pressed={selected === index}
                    onClick={() => {
                      setSelected(index);
                      resetConfirmation();
                    }}
                    className={optionClass(selected === index)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Cup size */}
            <div className="border-t border-white/10 pt-8">
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-white/40">
                02 — Select your size
              </p>

              <div className="grid grid-cols-3 gap-3">
                {sizes.map((item, index) => (
                  <button
                    key={item.name}
                    aria-pressed={size === index}
                    onClick={() => {
                      setSize(index);
                      resetConfirmation();
                    }}
                    className={`border p-4 text-left transition-all ${
                      size === index
                        ? "border-[#c58b50] bg-[#c58b50]/10"
                        : "border-white/10 hover:border-white/40"
                    }`}
                  >
                    <p className="font-serif text-xl">
                      {item.name}
                    </p>

                    <p className="mt-2 text-xs text-white/40">
                      {item.volume}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Strength */}
            <div className="border-t border-white/10 pt-8">
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-white/40">
                03 — Coffee strength
              </p>

              <div className="flex flex-wrap gap-3">
                {strengths.map((item) => (
                  <button
                    key={item}
                    aria-pressed={strength === item}
                    onClick={() => {
                      setStrength(item);
                      resetConfirmation();
                    }}
                    className={optionClass(strength === item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Milk */}
            <div className="border-t border-white/10 pt-8">
              <p className="mb-4 text-xs uppercase tracking-[0.25em] text-white/40">
                04 — Milk preference
              </p>

              <div className="flex flex-wrap gap-3">
                {["Whole Milk", "Oat Milk", "No Milk"].map(
                  (item) => (
                    <button
                      key={item}
                      aria-pressed={milk === item}
                      onClick={() => {
                        setMilk(item);
                        resetConfirmation();
                      }}
                      className={optionClass(milk === item)}
                    >
                      {item}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Sugar */}
            <div className="flex items-center justify-between border-t border-white/10 pt-8">
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-white/40">
                  05 — Sweetness
                </p>

                <p className="mt-2 font-serif text-xl">
                  {sugar === 0 ? "No sugar" : `${sugar} tsp sugar`}
                </p>
              </div>

              <div className="flex items-center gap-5">
                <button
                  aria-label="Decrease sugar"
                  disabled={sugar === 0}
                  onClick={() => {
                    setSugar((value) => Math.max(0, value - 1));
                    resetConfirmation();
                  }}
                  className="rounded-full border border-white/20 p-3 hover:border-[#c58b50] disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>

                <span className="text-lg">{sugar}</span>

                <button
                  aria-label="Increase sugar"
                  disabled={sugar === 4}
                  onClick={() => {
                    setSugar((value) => Math.min(4, value + 1));
                    resetConfirmation();
                  }}
                  className="rounded-full border border-white/20 p-3 hover:border-[#c58b50] disabled:opacity-30"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Price and cart */}
            <div className="border-t border-white/10 pt-8">
              <div className="mb-6 flex items-end justify-between">
                <div>
                  <p className="mb-2 text-xs uppercase tracking-widest text-white/40">
                    Your custom brew
                  </p>

                  <p
                    aria-live="polite"
                    className="font-serif text-4xl text-[#c58b50]"
                  >
                    Rs. {price.toLocaleString("en-PK")}
                  </p>
                </div>

                <ShoppingBag
                  size={28}
                  className="text-[#c58b50]"
                />
              </div>

              <button
                onClick={addToCart}
                disabled={added}
                className="flex w-full items-center justify-between rounded-full bg-[#c58b50] px-8 py-5 font-semibold text-[#100a07] transition-colors hover:bg-[#f5e9da] disabled:opacity-80"
              >
                {added ? "Added to your bag" : "Add to your bag"}

                {added ? (
                  <Check size={20} />
                ) : (
                  <ArrowUpRight size={20} />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
