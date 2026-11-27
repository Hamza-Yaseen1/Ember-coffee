"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Minus, Plus, Rotate3d, RotateCcw } from "lucide-react";
import type { CoffeeViewControls } from "./CoffeeExperienceCanvas";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const CoffeeExperienceCanvas = dynamic(() => import("./CoffeeExperienceCanvas"), {
  ssr: false,
  loading: () => null,
});

const noopSubscribe = () => () => {};

let cachedWebGLSupport: boolean | null = null;

function getWebGLSupport() {
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  if (typeof window === "undefined") return null;

  let supported = false;

  try {
    const canvas = document.createElement("canvas");
    supported = Boolean(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    supported = false;
  }

  cachedWebGLSupport = supported;
  return supported;
}

function getServerWebGLSupport() {
  return null;
}

function subscribeReducedMotion(onStoreChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onStoreChange);

  return () => query.removeEventListener("change", onStoreChange);
}

function getReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function getIntersectionObserverSupport() {
  return typeof window !== "undefined" && "IntersectionObserver" in window;
}

function getServerFalse() {
  return false;
}

function subscribeDesktopViewport(onStoreChange: () => void) {
  const query = window.matchMedia("(min-width: 768px)");
  query.addEventListener("change", onStoreChange);

  return () => query.removeEventListener("change", onStoreChange);
}

function getIsDesktopViewport() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 768px)").matches
  );
}

type BoundaryProps = {
  children: ReactNode;
  onError: () => void;
};

class CanvasErrorBoundary extends Component<BoundaryProps, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function CoffeeExperience3D() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewControlsRef = useRef<CoffeeViewControls | null>(null);
  const webglSupported = useSyncExternalStore(
    noopSubscribe,
    getWebGLSupport,
    getServerWebGLSupport
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getServerFalse
  );
  const supportsIntersectionObserver = useSyncExternalStore(
    noopSubscribe,
    getIntersectionObserverSupport,
    getServerFalse
  );
  const isDesktopViewport = useSyncExternalStore(
    subscribeDesktopViewport,
    getIsDesktopViewport,
    getServerFalse
  );
  const [hasEnteredLoadRange, setHasEnteredLoadRange] = useState(false);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isModelReady, setIsModelReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleReady = useCallback(() => {
    setIsModelReady(true);
  }, []);

  const handleCanvasError = useCallback(() => {
    setHasError(true);
  }, []);

  const handleControlsReady = useCallback((controls: CoffeeViewControls) => {
    viewControlsRef.current = controls;
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !supportsIntersectionObserver) return;

    const loadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEnteredLoadRange(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: "700px 0px" }
    );

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => setIsInViewport(entry.isIntersecting),
      { threshold: 0.01 }
    );

    loadObserver.observe(section);
    visibilityObserver.observe(section);

    return () => {
      loadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [supportsIntersectionObserver]);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = {
          trigger: section,
          start: "top 72%",
          once: true,
          refreshPriority: -3,
        };

        gsap.from("[data-coffee-3d-reveal]", {
          opacity: 0,
          y: 34,
          duration: 0.95,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: trigger,
        });

        gsap.from("[data-coffee-3d-panel]", {
          opacity: 0,
          y: 46,
          scale: 0.97,
          duration: 1.15,
          ease: "power3.out",
          scrollTrigger: trigger,
        });
      });

      return () => media.revert();
    },
    { scope: sectionRef }
  );

  const shouldLoad = !supportsIntersectionObserver || hasEnteredLoadRange;
  const isVisible = !supportsIntersectionObserver || isInViewport;
  const showCanvas =
    isDesktopViewport && webglSupported === true && shouldLoad && !hasError;
  const isStaticFallback =
    !isDesktopViewport || webglSupported === false || hasError;
  const isPreparing = !showCanvas && !isStaticFallback;
  const isLoadingCanvas = showCanvas && !isModelReady;

  const handleCustomize = () => {
    window.dispatchEvent(
      new CustomEvent("ember:select-coffee", { detail: "Latte" })
    );
  };

  return (
    <section
      id="coffee-3d"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#100a07] px-6 py-28 text-[#f5e9da] md:px-16 md:py-40"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-0 h-[38rem] w-[38rem] rounded-full bg-[#c58b50]/[0.08] blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-[34rem] w-[34rem] rounded-full bg-[#7b3f1d]/[0.09] blur-[160px]"
      />

      <div className="relative mx-auto grid max-w-[1500px] items-center gap-16 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
        <div className="relative z-10">
          <p
            data-coffee-3d-reveal
            className="mb-8 text-[11px] font-medium uppercase tracking-[0.45em] text-[#c58b50]"
          >
            The Ember Atelier — 04
          </p>

          <h2
            data-coffee-3d-reveal
            className="font-serif text-6xl leading-[0.94] tracking-tight md:text-8xl lg:text-[7.2rem]"
          >
            Coffee, from <span className="italic text-[#c58b50]">every angle.</span>
          </h2>

          <p
            data-coffee-3d-reveal
            className="mt-8 max-w-lg text-base leading-8 text-white/55 md:text-lg"
          >
            A cup is more than an object. Turn it in the light, follow the curve
            of the handle, and watch the latte art move across the crema. The
            ceramic is finished matte black; the coffee remains untouched.
          </p>

          <div
            data-coffee-3d-reveal
            className="mt-10 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              aria-label="Zoom in"
              disabled={!showCanvas || !isModelReady}
              onClick={() => viewControlsRef.current?.zoomIn()}
              className="flex size-12 items-center justify-center rounded-full border border-white/20 text-[#f5e9da] transition-colors hover:border-[#c58b50] hover:text-[#c58b50] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Plus size={18} />
            </button>
            <button
              type="button"
              aria-label="Zoom out"
              disabled={!showCanvas || !isModelReady}
              onClick={() => viewControlsRef.current?.zoomOut()}
              className="flex size-12 items-center justify-center rounded-full border border-white/20 text-[#f5e9da] transition-colors hover:border-[#c58b50] hover:text-[#c58b50] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Minus size={18} />
            </button>
            <button
              type="button"
              aria-label="Reset view"
              disabled={!showCanvas || !isModelReady}
              onClick={() => viewControlsRef.current?.reset()}
              className="flex size-12 items-center justify-center rounded-full border border-white/20 text-[#f5e9da] transition-colors hover:border-[#c58b50] hover:text-[#c58b50] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <RotateCcw size={17} />
            </button>
            <span className="ml-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-white/35">
              <Rotate3d size={15} className="text-[#c58b50]" />
              Drag to rotate
            </span>
          </div>

          <a
            data-coffee-3d-reveal
            href="#coffee-builder"
            onClick={handleCustomize}
            className="mt-12 inline-flex min-h-13 items-center gap-6 rounded-full bg-[#c58b50] px-8 py-4 text-sm font-semibold text-[#100a07] transition-colors hover:bg-[#f5e9da]"
          >
            Customize Your Coffee
            <ArrowUpRight size={18} />
          </a>
        </div>

        <div data-coffee-3d-panel className="relative">
          <div
            onWheelCapture={(event) => event.stopPropagation()}
            className="coffee-3d-canvas relative aspect-square w-full overflow-hidden rounded-sm border border-white/10 bg-[#140c08] md:aspect-[4/3]"
            aria-busy={isLoadingCanvas || isPreparing}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(197,139,80,0.14),transparent_55%)]" />

            {(isStaticFallback || isPreparing) && (
              <Image
                src="/coffee-builder/latte.webp"
                alt="A latte with heart latte art in a dark ceramic cup"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover opacity-55"
              />
            )}

            {showCanvas && (
              <CanvasErrorBoundary onError={handleCanvasError}>
                <CoffeeExperienceCanvas
                  active={isVisible}
                  reducedMotion={reducedMotion}
                  onReady={handleReady}
                  onControlsReady={handleControlsReady}
                />
              </CanvasErrorBoundary>
            )}

            {(isLoadingCanvas || isPreparing) && (
              <div
                aria-live="polite"
                className="absolute inset-0 flex flex-col items-center justify-center bg-[#100a07]/55 text-center backdrop-blur-sm"
              >
                <span className="size-9 animate-spin rounded-full border border-white/15 border-t-[#c58b50]" />
                <p className="mt-5 text-[10px] uppercase tracking-[0.4em] text-white/60">
                  Pouring the details
                </p>
              </div>
            )}

            {isStaticFallback && (
              <div className="absolute bottom-5 left-5 rounded-full border border-white/15 bg-[#100a07]/75 px-4 py-2 text-[10px] uppercase tracking-[0.28em] text-white/60 backdrop-blur-md">
                Static view — 3D unavailable
              </div>
            )}

            <span className="pointer-events-none absolute inset-y-8 left-8 w-px bg-gradient-to-b from-transparent via-[#c58b50]/35 to-transparent" />
            <span className="pointer-events-none absolute inset-x-8 top-8 h-px bg-gradient-to-r from-transparent via-[#c58b50]/25 to-transparent" />
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[10px] uppercase tracking-[0.28em] text-white/35">
            <span>Matte black ceramic · original latte art</span>
            <span>01 / 01</span>
          </div>
        </div>
      </div>
    </section>
  );
}
