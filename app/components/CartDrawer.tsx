
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { pauseScroll, resumeScroll } from "./SmoothScroll";
import {
  ShoppingBag,
  X,
  Minus,
  Plus,
  Trash2,
  ArrowUpRight,
} from "lucide-react";

type CartItem = {
  id: string;
  coffee: string;
  size: string;
  strength: string;
  milk: string;
  sugar: number;
  price: number;
  quantity: number;
  image: string;
};

const formatPrice = (price: number) =>
  `Rs. ${price.toLocaleString("en-PK")}`;

export default function CartDrawer() {
  const [open, setOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // Synchronize cart with localStorage
  useEffect(() => {
    function syncCart() {
      try {
        const saved = JSON.parse(
          localStorage.getItem("ember-cart") || "[]"
        );

        setCart(Array.isArray(saved) ? saved : []);
      } catch {
        setCart([]);
      }
    }

    function handleCartUpdate() {
      syncCart();
      setOpen(true);
    }

    syncCart();

    window.addEventListener(
      "cart-updated",
      handleCartUpdate
    );

    window.addEventListener("storage", syncCart);

    return () => {
      window.removeEventListener(
        "cart-updated",
        handleCartUpdate
      );

      window.removeEventListener("storage", syncCart);
    };
  }, []);

  // Drawer animation
  useEffect(() => {
    const dialog = dialogRef.current;
    const drawer = drawerRef.current;
    const overlay = overlayRef.current;

    if (!dialog || !drawer || !overlay) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (open && !dialog.open) {
      dialog.showModal();

      gsap.set(drawer, { xPercent: 100 });
      gsap.set(overlay, { opacity: 0 });
    }

    if (!dialog.open) return;

    const timeline = gsap.timeline({
      onComplete: () => {
        if (!open && dialog.open) {
          dialog.close();
          triggerRef.current?.focus();
        }
      },
    });

    timeline
      .to(
        overlay,
        {
          opacity: open ? 1 : 0,
          duration: reducedMotion ? 0 : 0.3,
        },
        0
      )
      .to(
        drawer,
        {
          xPercent: open ? 0 : 100,
          duration: reducedMotion ? 0 : 0.55,
          ease: "power3.inOut",
        },
        0
      );

    return () => {
      timeline.kill();
    };
  }, [open]);

  // Prevent background scrolling
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pauseScroll();

    return () => {
      document.body.style.overflow = previous;
      resumeScroll();
    };
  }, [open]);

  function saveCart(updated: CartItem[]) {
    try {
      localStorage.setItem(
        "ember-cart",
        JSON.stringify(updated)
      );

      setCart(updated);
    } catch {
      alert("Unable to update your shopping bag.");
    }
  }

  function updateQuantity(id: string, amount: number) {
    const updated = cart.map((item) =>
      item.id === id
        ? {
            ...item,
            quantity: Math.max(
              1,
              item.quantity + amount
            ),
          }
        : item
    );

    saveCart(updated);
  }

  function removeItem(id: string) {
    saveCart(cart.filter((item) => item.id !== id));
  }

  return (
    <>
      {/* Shopping bag trigger */}
      <button
        ref={triggerRef}
        onClick={() => setOpen(true)}
        aria-label={`Open shopping bag, ${totalItems} items`}
        className="relative rounded-full border border-white/20 p-3 text-[#f5e9da] transition-colors hover:border-[#c58b50]"
      >
        <ShoppingBag size={20} />

        {totalItems > 0 && (
          <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-[#c58b50] text-[10px] font-bold text-black">
            {totalItems}
          </span>
        )}
      </button>

      {/* Cart modal */}
      <dialog
        ref={dialogRef}
        aria-labelledby="cart-title"
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
      >
        {/* Overlay */}
        <div
          ref={overlayRef}
          onClick={() => setOpen(false)}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Drawer */}
        <div
          ref={drawerRef}
          className="absolute right-0 top-0 flex h-full w-full max-w-[500px] flex-col bg-[#140d09] text-[#f5e9da] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-7 md:px-8">
            <div>
              <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
                Your Ember Experience
              </p>

              <h2
                id="cart-title"
                className="font-serif text-4xl"
              >
                Your bag.
              </h2>

              <p className="mt-2 text-xs text-white/50">
                {totalItems} items
              </p>
            </div>

            <button
              autoFocus
              onClick={() => setOpen(false)}
              aria-label="Close shopping bag"
              className="rounded-full border border-white/15 p-3 transition-colors hover:border-[#c58b50]"
            >
              <X size={20} />
            </button>
          </div>

          {/* Empty cart */}
          {cart.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <ShoppingBag
                size={60}
                strokeWidth={0.8}
                className="mb-8 text-[#c58b50]"
              />

              <h3 className="font-serif text-3xl">
                Something is brewing.
              </h3>

              <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/50">
                Your bag is empty. Create your perfect
                coffee and make it yours.
              </p>

              <a
                href="#coffee-builder"
                onClick={() => setOpen(false)}
                className="mt-8 rounded-full bg-[#c58b50] px-7 py-4 text-sm font-semibold text-black"
              >
                Build your coffee
              </a>
            </div>
          ) : (
            <>
              {/* Cart products */}
              <div
                data-lenis-prevent
                className="flex-1 space-y-6 overflow-y-auto px-6 py-8 md:px-8"
              >
                {cart.map((item) => (
                  <article
                    key={item.id}
                    className="flex gap-4 border-b border-white/10 pb-6"
                  >
                    <div className="relative size-24 shrink-0 overflow-hidden bg-[#302018] md:size-28">
                      <Image
                        src={item.image}
                        alt={item.coffee}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-2xl">
                          {item.coffee}
                        </h3>

                        <button
                          onClick={() =>
                            removeItem(item.id)
                          }
                          aria-label={`Remove ${item.coffee}`}
                          className="text-white/40 transition-colors hover:text-red-400"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-white/50">
                        {item.size} · {item.strength}
                        <br />
                        {item.milk} · {item.sugar} tsp sugar
                      </p>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 rounded-full border border-white/15 px-3 py-2">
                          <button
                            disabled={item.quantity === 1}
                            aria-label="Decrease quantity"
                            onClick={() =>
                              updateQuantity(item.id, -1)
                            }
                            className="disabled:opacity-30"
                          >
                            <Minus size={14} />
                          </button>

                          <span className="text-xs">
                            {item.quantity}
                          </span>

                          <button
                            aria-label="Increase quantity"
                            onClick={() =>
                              updateQuantity(item.id, 1)
                            }
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        <p className="text-sm font-semibold text-[#c58b50]">
                          {formatPrice(
                            item.price * item.quantity
                          )}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Cart totals */}
              <div className="border-t border-white/10 bg-[#100a07] px-6 py-7 md:px-8">
                <div className="mb-3 flex justify-between text-sm text-white/50">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="mb-6 flex items-center justify-between">
                  <span className="font-serif text-2xl">
                    Total
                  </span>

                  <span
                    aria-live="polite"
                    className="font-serif text-3xl text-[#c58b50]"
                  >
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-between rounded-full bg-[#c58b50] px-7 py-5 text-sm font-semibold text-black transition-colors hover:bg-[#f5e9da]"
                >
                  Proceed to checkout
                  <ArrowUpRight size={20} />
                </Link>

                <button
                  onClick={() => setOpen(false)}
                  className="mt-5 w-full text-center text-xs text-white/40 transition-colors hover:text-white"
                >
                  Continue exploring
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
