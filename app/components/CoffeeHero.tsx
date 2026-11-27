"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FRAME_COUNT = 103;
const PRIORITY_FRAMES = 15;
const BACKGROUND_BATCH_SIZE = 4;

const FRAME_FOLDERS = {
  desktop: "/frames",
  mobile: "/frames-mobile",
} as const;

type DrawRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const scenes = [
  {
    label: "01 — THE ORIGIN",
    title: "It all starts with a bean.",
    description: "Every extraordinary cup begins somewhere.",
  },
  {
    label: "02 — THE AROMA",
    title: "Unlock the aroma.",
    description: "Rich flavors. Carefully roasted. Naturally exceptional.",
  },
  {
    label: "03 — THE CRAFT",
    title: "Crafted to perfection.",
    description: "Precision and passion in every single drop.",
  },
  {
    label: "04 — THE EXPERIENCE",
    title: "More than just coffee.",
    description: "A moment worth slowing down for.",
  },
];

function frameSrc(folder: string, index: number) {
  return `${folder}/frame_${String(index + 1).padStart(4, "0")}.webp`;
}

export default function CoffeeHero() {
  const containerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const chapterRef = useRef<HTMLSpanElement>(null);

  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [error, setError] = useState(false);

  useGSAP(
    () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      const textContainer = textRef.current;
      const progress = progressRef.current;
      const hint = hintRef.current;

      if (!canvas || !container || !textContainer) return;

      const media = gsap.matchMedia();

      media.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
      const ctx = canvas.getContext("2d", { alpha: false });

      if (!ctx) {
        setError(true);
        setLoading(false);
        return;
      }

      const canvasElement = canvas;
      const context = ctx;
      const heroContainer = container;
      const elements = Array.from(textContainer.children);
      const overlays = [progress, hint].filter(
        (element): element is HTMLDivElement => element !== null
      );
      const frameFolder = FRAME_FOLDERS.desktop;
      const images: Array<HTMLImageElement | null> = Array(FRAME_COUNT).fill(
        null
      );
      let rects = new WeakMap<HTMLImageElement, DrawRect>();
      const animation = { frame: 0 };

      let active = true;
      let lastDrawnFrame = -1;
      let timeline: gsap.core.Timeline | undefined;
      let rafId = 0;
      let renderQueued = false;
      let forceNextRender = false;

      function isReady(
        image: HTMLImageElement | null
      ): image is HTMLImageElement {
        return image !== null && image.complete && image.naturalWidth > 0;
      }

      function getDrawRect(image: HTMLImageElement): DrawRect {
        const cached = rects.get(image);

        if (cached) return cached;

        const scale = Math.max(
          canvasElement.width / image.naturalWidth,
          canvasElement.height / image.naturalHeight
        );
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        const rect = {
          x: (canvasElement.width - width) / 2,
          y: (canvasElement.height - height) / 2,
          width,
          height,
        };

        rects.set(image, rect);
        return rect;
      }

      function nearestReadyFrame(index: number) {
        if (isReady(images[index])) return index;

        for (let distance = 1; distance < FRAME_COUNT; distance++) {
          const previous = index - distance;
          const next = index + distance;

          if (previous >= 0 && isReady(images[previous])) return previous;
          if (next < FRAME_COUNT && isReady(images[next])) return next;
        }

        return null;
      }

      function render(force = false) {
        if (!active) return;

        const frame = Math.max(
          0,
          Math.min(FRAME_COUNT - 1, Math.round(animation.frame))
        );
        const chapter = Math.min(
          scenes.length,
          Math.floor((frame / FRAME_COUNT) * scenes.length) + 1
        );

        if (chapterRef.current) {
          chapterRef.current.textContent = String(chapter).padStart(2, "0");
        }

        const nearest = nearestReadyFrame(frame);

        if (nearest === null) return;
        if (!force && nearest === lastDrawnFrame) return;

        const image = images[nearest];

        if (!isReady(image)) return;

        const rect = getDrawRect(image);

        context.clearRect(0, 0, canvasElement.width, canvasElement.height);
        context.drawImage(image, rect.x, rect.y, rect.width, rect.height);

        lastDrawnFrame = nearest;
      }

      function requestRender(force = false) {
        if (renderQueued) {
          if (force) forceNextRender = true;
          return;
        }

        renderQueued = true;
        if (force) forceNextRender = true;

        rafId = window.requestAnimationFrame(() => {
          renderQueued = false;
          const shouldForce = forceNextRender;
          forceNextRender = false;
          render(shouldForce);
        });
      }

      function releaseImage(image: HTMLImageElement) {
        image.onload = null;
        image.onerror = null;
        image.removeAttribute("src");
      }

      function loadImage(index: number, priority: boolean): Promise<boolean> {
        if (!active) return Promise.resolve(false);

        const image = new Image();

        image.decoding = "async";
        image.fetchPriority = priority ? "high" : "low";
        images[index] = image;

        return new Promise<boolean>((resolve) => {
          image.onload = () => {
            image.onload = null;
            image.onerror = null;

            if (!active) {
              releaseImage(image);
              resolve(false);
              return;
            }

            requestRender(true);
            resolve(true);
          };

          image.onerror = () => {
            if (active) images[index] = null;
            releaseImage(image);
            resolve(false);
          };

          image.src = frameSrc(frameFolder, index);
        });
      }

      function resize() {
        if (!active) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.round(heroContainer.clientWidth * dpr));
        const height = Math.max(1, Math.round(heroContainer.clientHeight * dpr));

        if (
          canvasElement.width === width &&
          canvasElement.height === height
        ) {
          return;
        }

        canvasElement.width = width;
        canvasElement.height = height;
        rects = new WeakMap<HTMLImageElement, DrawRect>();
        lastDrawnFrame = -1;
        requestRender(true);
      }

      async function loadPriorityFrames() {
        let settled = 0;
        let ready = 0;

        await Promise.all(
          Array.from({ length: PRIORITY_FRAMES }, (_, index) =>
            loadImage(index, true).then((loaded) => {
              if (!active) return;

              settled += 1;
              if (loaded) ready += 1;

              setLoadProgress(
                Math.round((settled / PRIORITY_FRAMES) * 100)
              );
            })
          )
        );

        return active && ready > 0;
      }

      async function loadBackgroundFrames() {
        for (
          let start = PRIORITY_FRAMES;
          start < FRAME_COUNT;
          start += BACKGROUND_BATCH_SIZE
        ) {
          if (!active) return;

          const end = Math.min(start + BACKGROUND_BATCH_SIZE, FRAME_COUNT);
          const batch: Promise<boolean>[] = [];

          for (let index = start; index < end; index++) {
            batch.push(loadImage(index, false));
          }

          await Promise.all(batch);
        }
      }

      function startExperience() {
        if (timeline) {
          timeline.scrollTrigger?.kill();
          timeline.kill();
        }

        gsap.killTweensOf(elements);
        gsap.killTweensOf(overlays);

        gsap.set(elements, {
          opacity: 0,
          y: 35,
          filter: "blur(8px)",
        });

        gsap.set(elements[0], {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            id: "hero-frames",
            trigger: heroContainer,
            start: "top top",
            end: () =>
              window.innerWidth < 768 ? "+=2200" : "+=3000",
            scrub: 0.6,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: 1,
          },
        });

        timeline = tl;

        // Coffee frame animation
        tl.to(
          animation,
          {
            frame: FRAME_COUNT - 1,
            duration: 4,
            ease: "none",
            snap: "frame",
            onUpdate: () => requestRender(),
          },
          0
        );

        // Cinematic text transitions
        elements.forEach((element, index) => {
          if (index > 0) {
            tl.to(
              element,
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                duration: 0.25,
                ease: "power2.out",
              },
              index
            );
          }

          if (index < elements.length - 1) {
            tl.to(
              element,
              {
                opacity: 0,
                y: -35,
                filter: "blur(8px)",
                duration: 0.25,
                ease: "power2.in",
              },
              index + 0.75
            );
          }
        });

        // Scroll progress indicator
        tl.fromTo(
          progress,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 4,
            ease: "none",
          },
          0
        );

        // Hide scroll instruction
        tl.to(
          hint,
          {
            opacity: 0,
            duration: 0.4,
          },
          0.4
        );

        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }

      resize();
      window.addEventListener("resize", resize);

      void (async () => {
        const hasFrames = await loadPriorityFrames();

        if (!active) return;

        if (!hasFrames) {
          setLoading(false);
          setError(true);
          console.error("Failed to load coffee frames.");
          return;
        }

        setLoading(false);
        render(true);
        startExperience();
        void loadBackgroundFrames();
      })();

        return () => {
          active = false;

          if (rafId) window.cancelAnimationFrame(rafId);

          timeline?.scrollTrigger?.kill();
          timeline?.kill();

          gsap.killTweensOf(elements);
          gsap.killTweensOf(overlays);

          window.removeEventListener("resize", resize);

          images.forEach((image) => {
            if (image) releaseImage(image);
          });
        };
        }
      );

      media.add("(max-width: 767px), (prefers-reduced-motion: reduce)", () => {
        setLoading(false);
      });

      return () => media.revert();
    },
    { scope: containerRef }
  );

  return (
    <section
      id="experience"
      ref={containerRef}
      className="relative h-dvh w-full overflow-hidden bg-[#100a07]"
    >
      {/* Coffee animation */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full max-md:hidden motion-reduce:hidden"
        aria-hidden="true"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-cover bg-center motion-reduce:block max-md:hidden"
        style={{
          backgroundImage: `url(${FRAME_FOLDERS.desktop}/frame_0001.webp)`,
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 block bg-cover bg-center md:hidden"
        style={{
          backgroundImage: `url(${FRAME_FOLDERS.mobile}/frame_0001.webp)`,
        }}
      />

      {/* Cinematic overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/75 via-black/20 to-transparent" />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

      {/* Cinematic text */}
      <div
        ref={textRef}
        className="pointer-events-none absolute inset-0 z-10"
      >
        {scenes.map((scene, index) => (
          <div
            key={scene.label}
            className={`absolute inset-0 flex flex-col justify-center px-6 opacity-0 md:px-16 lg:px-24 ${
              index === 0 ? "motion-reduce:opacity-100" : "motion-reduce:opacity-0"
            }`}
          >
            <p className="mb-5 text-[10px] font-medium tracking-[0.4em] text-[#c58b50] md:text-xs">
              {scene.label}
            </p>

            <h2 className="max-w-3xl font-serif text-5xl leading-[1.05] tracking-tight text-[#f5e9da] md:text-7xl lg:text-8xl">
              {scene.title}
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/70 md:text-base">
              {scene.description}
            </p>
          </div>
        ))}
      </div>

      {/* Scroll instruction */}
      <div
        ref={hintRef}
        className="absolute bottom-12 left-1/2 z-20 -translate-x-1/2 text-center motion-reduce:hidden"
      >
        <p className="whitespace-nowrap text-[10px] uppercase tracking-[0.4em] text-white/70">
          Scroll to discover
        </p>

        <span className="mt-3 inline-block animate-bounce text-xl text-[#c58b50]">
          ↓
        </span>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 z-30 h-[3px] w-full bg-white/10 motion-reduce:hidden">
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-[#c58b50]"
        />
      </div>

      <div className="absolute bottom-12 right-6 z-20 hidden items-center gap-4 md:flex">
        <span
          ref={chapterRef}
          className="font-serif text-5xl text-[#f5e9da]"
        >
          01
        </span>

        <div className="h-px w-10 bg-[#c58b50]" />

        <span className="text-sm text-white/40">04</span>
      </div>

      {/* Loading screen */}
      {loading && (
        <div className="absolute inset-0 z-[70] flex flex-col items-center justify-center bg-[#100a07] motion-reduce:hidden">
          <h2 className="font-serif text-5xl tracking-widest text-[#f5e9da]">
            EMBER.
          </h2>

          <p className="mt-4 text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
            Brewing your experience
          </p>

          <div className="mt-8 h-[2px] w-48 overflow-hidden bg-white/10">
            <div
              className="h-full bg-[#c58b50] transition-all duration-300"
              style={{ width: `${loadProgress}%` }}
            />
          </div>

          <span className="mt-4 text-xs text-white/40">
            {loadProgress}%
          </span>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#100a07] px-6 text-center text-white">
          <p>Unable to load the coffee experience.</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 border border-[#c58b50] px-6 py-3 text-[#c58b50]"
          >
            Try Again
          </button>
        </div>
      )}
    </section>
  );
}
