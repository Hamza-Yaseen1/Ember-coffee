"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MapPin,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

gsap.registerPlugin(useGSAP);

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

type Fulfillment = "delivery" | "pickup";

type CustomerDetails = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  postalCode: string;
  pickupLocation: string;
  pickupTime: string;
  instructions: string;
};

type Order = {
  id: string;
  createdAt: string;
  items: CartItem[];
  customer: CustomerDetails;
  fulfillment: Fulfillment;
  paymentMethod: "cash-on-delivery" | "pay-at-pickup";
  subtotal: number;
  deliveryFee: number;
  total: number;
};

type FieldProps = {
  label: string;
  name: keyof CustomerDetails;
  value: string;
  error?: string;
  placeholder?: string;
  autoComplete?: string;
  type?: string;
  onChange: (name: keyof CustomerDetails, value: string) => void;
};

const CART_KEY = "ember-cart";
const ORDERS_KEY = "ember-orders";
const DELIVERY_FEE = 150;
const FREE_DELIVERY_THRESHOLD = 3000;

const emptyDetails: CustomerDetails = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  postalCode: "",
  pickupLocation: "Ember Roastery — Gulberg",
  pickupTime: "In 20 minutes",
  instructions: "",
};

function subscribeCart(onStoreChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_KEY || event.key === null) onStoreChange();
  };
  const handleCartUpdated = () => onStoreChange();

  window.addEventListener("storage", handleStorage);
  window.addEventListener("cart-updated", handleCartUpdated);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("cart-updated", handleCartUpdated);
  };
}

function getCartSnapshot() {
  try {
    return localStorage.getItem(CART_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerCartSnapshot() {
  return "[]";
}

function parseCart(snapshot: string): CartItem[] {
  try {
    const parsed = JSON.parse(snapshot);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function formatPrice(price: number) {
  return `Rs. ${price.toLocaleString("en-PK")}`;
}

function createOrderId() {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8).toUpperCase()
      : Math.random().toString(36).slice(2, 10).toUpperCase();

  return `EMBER-${Date.now().toString(36).toUpperCase()}-${random}`;
}

function Field({
  label,
  name,
  value,
  error,
  placeholder,
  autoComplete,
  type = "text",
  onChange,
}: FieldProps) {
  return (
    <label className="block">
      <span className="mb-3 block text-[10px] uppercase tracking-[0.32em] text-white/45">
        {label}
      </span>
      <input
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        onChange={(event) => onChange(name, event.target.value)}
        className={`w-full rounded-sm border bg-[#140d09] px-4 py-4 text-sm text-[#f5e9da] outline-none transition-colors placeholder:text-white/20 focus:border-[#c58b50] ${
          error ? "border-red-400" : "border-white/15"
        }`}
      />
      {error && (
        <span
          id={`${name}-error`}
          role="alert"
          className="mt-2 block text-xs text-red-300"
        >
          {error}
        </span>
      )}
    </label>
  );
}

export default function CheckoutPage() {
  const rootRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submissionLock = useRef(false);

  const cartSnapshot = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );
  const cart = useMemo(() => parseCart(cartSnapshot), [cartSnapshot]);

  const [fulfillment, setFulfillment] = useState<Fulfillment>("delivery");
  const [details, setDetails] = useState<CustomerDetails>(emptyDetails);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const [submittedOrder, setSubmittedOrder] = useState<Order | null>(null);

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee =
    fulfillment === "delivery" && subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD
      ? DELIVERY_FEE
      : 0;
  const total = subtotal + deliveryFee;
  const paymentMethod =
    fulfillment === "delivery" ? "cash-on-delivery" : "pay-at-pickup";
  const paymentLabel =
    fulfillment === "delivery" ? "Cash on delivery" : "Pay at pickup";

  const updateDetail = useCallback(
    <K extends keyof CustomerDetails>(name: K, value: CustomerDetails[K]) => {
      setDetails((current) => ({ ...current, [name]: value }));
      setErrors((current) => {
        if (!current[name]) return current;
        const next = { ...current };
        delete next[name];
        return next;
      });
    },
    []
  );

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-checkout-reveal]", {
          opacity: 0,
          y: 26,
          duration: 0.8,
          stagger: 0.09,
          ease: "power3.out",
        });
      });

      return () => media.revert();
    },
    { scope: rootRef }
  );

  useGSAP(
    () => {
      if (!submittedOrder) return;

      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline();

        timeline
          .from("[data-confirm-card]", {
            opacity: 0,
            y: 44,
            scale: 0.96,
            duration: 0.85,
            ease: "power3.out",
          })
          .from(
            "[data-confirm-line]",
            {
              opacity: 0,
              y: 16,
              duration: 0.5,
              stagger: 0.08,
              ease: "power2.out",
            },
            "-=0.4"
          )
          .from(
            "[data-confirm-check]",
            {
              scale: 0,
              rotation: -40,
              duration: 0.7,
              ease: "back.out(1.8)",
            },
            "-=0.8"
          );
      });

      return () => media.revert();
    },
    { scope: rootRef, dependencies: [submittedOrder] }
  );

  function validate() {
    const next: Record<string, string> = {};

    if (!details.firstName.trim()) next.firstName = "Enter your first name.";
    if (!details.lastName.trim()) next.lastName = "Enter your last name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    if (details.phone.replace(/\D/g, "").length < 7) {
      next.phone = "Enter a valid phone number.";
    }

    if (fulfillment === "delivery") {
      if (!details.addressLine1.trim()) {
        next.addressLine1 = "Enter your street address.";
      }
      if (!details.city.trim()) next.city = "Enter your city.";
      if (!details.postalCode.trim()) {
        next.postalCode = "Enter your postal code.";
      }
    } else {
      if (!details.pickupLocation.trim()) {
        next.pickupLocation = "Choose a pickup location.";
      }
      if (!details.pickupTime.trim()) next.pickupTime = "Choose a pickup time.";
    }

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submissionLock.current || submitting || submittedOrder) return;
    if (cart.length === 0) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    setSubmissionError("");

    const firstInvalid = Object.keys(nextErrors)[0];

    if (firstInvalid) {
      requestAnimationFrame(() => {
        formRef.current
          ?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)
          ?.focus();
      });
      return;
    }

    submissionLock.current = true;
    setSubmitting(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 600));

      const order: Order = {
        id: createOrderId(),
        createdAt: new Date().toISOString(),
        items: cart,
        customer: { ...details },
        fulfillment,
        paymentMethod,
        subtotal,
        deliveryFee,
        total,
      };

      let orders: Order[] = [];

      try {
        const saved = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
        orders = Array.isArray(saved) ? (saved as Order[]) : [];
      } catch {
        orders = [];
      }

      localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...orders]));
      localStorage.setItem(CART_KEY, "[]");
      window.dispatchEvent(new Event("cart-updated"));

      setSubmittedOrder(order);
    } catch {
      setSubmissionError(
        "We could not save your order. Your bag is still intact — please try again."
      );
    } finally {
      submissionLock.current = false;
      setSubmitting(false);
    }
  }

  function selectFulfillment(next: Fulfillment) {
    setFulfillment(next);
    setErrors({});
  }

  const fieldClass = (name: keyof CustomerDetails) =>
    `w-full rounded-sm border bg-[#140d09] px-4 py-4 text-sm text-[#f5e9da] outline-none transition-colors placeholder:text-white/20 focus:border-[#c58b50] ${
      errors[name] ? "border-red-400" : "border-white/15"
    }`;

  return (
    <main ref={rootRef} className="min-h-screen bg-[#100a07] text-[#f5e9da]">
      <header className="border-b border-white/10 bg-[#100a07]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-[1500px] items-center justify-between px-6 md:px-16">
          <Link href="/" className="font-serif text-3xl tracking-tight">
            ember<span className="text-[#c58b50]">.</span>
          </Link>

          <p className="text-[10px] uppercase tracking-[0.4em] text-white/40">
            Checkout
          </p>

          <Link
            href="/"
            className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-white/50 transition-colors hover:text-[#c58b50]"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Back to experience</span>
          </Link>
        </div>
      </header>

      {submittedOrder ? (
        <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-4xl items-center px-6 py-20 md:px-16">
          <div
            data-confirm-card
            className="w-full rounded-sm border border-[#c58b50]/25 bg-[#140d09] px-7 py-14 text-center shadow-[0_35px_120px_rgba(0,0,0,0.45)] md:px-16 md:py-20"
          >
            <div
              data-confirm-check
              className="mx-auto flex size-20 items-center justify-center rounded-full border border-[#c58b50]/40 bg-[#c58b50]/10 text-[#c58b50]"
            >
              <Check size={38} strokeWidth={1.5} />
            </div>

            <p
              data-confirm-line
              className="mt-10 text-[10px] uppercase tracking-[0.45em] text-[#c58b50]"
            >
              Order confirmed
            </p>

            <h1
              data-confirm-line
              className="mt-5 font-serif text-5xl leading-none tracking-tight md:text-7xl"
            >
              The ember is on its way.
            </h1>

            <p
              data-confirm-line
              className="mx-auto mt-7 max-w-xl text-sm leading-7 text-white/50"
            >
              Thank you, {submittedOrder.customer.firstName}. Your order has been
              saved in this browser and is ready for the next step.
            </p>

            <div
              data-confirm-line
              className="mx-auto mt-10 max-w-md border-y border-white/10 py-6"
            >
              <p className="text-[10px] uppercase tracking-[0.35em] text-white/35">
                Order ID
              </p>
              <p
                data-testid="order-id"
                className="mt-3 font-serif text-2xl text-[#c58b50] md:text-3xl"
              >
                {submittedOrder.id}
              </p>
            </div>

            <div
              data-confirm-line
              className="mx-auto mt-8 grid max-w-md gap-3 text-left text-sm text-white/55"
            >
              <div className="flex justify-between gap-6">
                <span>Fulfillment</span>
                <span className="text-[#f5e9da] capitalize">
                  {submittedOrder.fulfillment}
                </span>
              </div>
              <div className="flex justify-between gap-6">
                <span>Payment</span>
                <span className="text-[#f5e9da]">
                  {submittedOrder.paymentMethod === "cash-on-delivery"
                    ? "Cash on delivery"
                    : "Pay at pickup"}
                </span>
              </div>
              <div className="flex justify-between gap-6">
                <span>Items</span>
                <span className="text-[#f5e9da]">
                  {submittedOrder.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  )}
                </span>
              </div>
              <div className="flex justify-between gap-6 border-t border-white/10 pt-3">
                <span>Total paid on arrival</span>
                <span className="font-serif text-xl text-[#c58b50]">
                  {formatPrice(submittedOrder.total)}
                </span>
              </div>
            </div>

            <div
              data-confirm-line
              className="mt-12 flex flex-wrap justify-center gap-4"
            >
              <Link
                href="/"
                className="rounded-full bg-[#c58b50] px-8 py-4 text-sm font-semibold text-[#100a07] transition-colors hover:bg-[#f5e9da]"
              >
                Continue exploring
              </Link>
              <Link
                href="/#coffee-builder"
                className="rounded-full border border-white/20 px-8 py-4 text-sm font-semibold transition-colors hover:border-[#c58b50] hover:text-[#c58b50]"
              >
                Build another coffee
              </Link>
            </div>
          </div>
        </section>
      ) : cart.length === 0 ? (
        <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
          <ShoppingBag
            size={64}
            strokeWidth={0.8}
            className="mb-9 text-[#c58b50]"
          />
          <h1
            data-checkout-reveal
            className="font-serif text-5xl leading-none tracking-tight md:text-7xl"
          >
            Nothing to check out.
          </h1>
          <p
            data-checkout-reveal
            className="mt-6 max-w-md text-sm leading-7 text-white/50"
          >
            Your bag is empty. Build a coffee first, then come back and we will
            have everything ready.
          </p>
          <Link
            data-checkout-reveal
            href="/#coffee-builder"
            className="mt-10 inline-flex items-center gap-4 rounded-full bg-[#c58b50] px-8 py-4 text-sm font-semibold text-[#100a07] transition-colors hover:bg-[#f5e9da]"
          >
            Build your coffee
            <ArrowRight size={18} />
          </Link>
        </section>
      ) : (
        <section className="mx-auto max-w-[1500px] px-6 py-16 md:px-16 md:py-24">
          <div className="mb-14 max-w-3xl">
            <p
              data-checkout-reveal
              className="mb-6 text-[11px] font-medium uppercase tracking-[0.45em] text-[#c58b50]"
            >
              The Ember Checkout — 05
            </p>
            <h1
              data-checkout-reveal
              className="font-serif text-6xl leading-[0.92] tracking-tight md:text-8xl"
            >
              Almost yours.
            </h1>
            <p
              data-checkout-reveal
              className="mt-7 max-w-xl text-sm leading-7 text-white/50 md:text-base"
            >
              A few details and your coffee is reserved. This is a demo
              checkout — no real payment is taken.
            </p>
          </div>

          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-16"
          >
            <div className="space-y-12">
              <div data-checkout-reveal>
                <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
                  01 / Fulfillment
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={fulfillment === "delivery"}
                    onClick={() => selectFulfillment("delivery")}
                    className={`flex items-center gap-4 rounded-sm border px-6 py-6 text-left transition-colors ${
                      fulfillment === "delivery"
                        ? "border-[#c58b50] bg-[#c58b50]/10"
                        : "border-white/15 hover:border-white/35"
                    }`}
                  >
                    <Truck size={22} className="text-[#c58b50]" />
                    <span>
                      <span className="block font-serif text-xl">Delivery</span>
                      <span className="mt-1 block text-xs text-white/45">
                        To your door · cash on delivery
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={fulfillment === "pickup"}
                    onClick={() => selectFulfillment("pickup")}
                    className={`flex items-center gap-4 rounded-sm border px-6 py-6 text-left transition-colors ${
                      fulfillment === "pickup"
                        ? "border-[#c58b50] bg-[#c58b50]/10"
                        : "border-white/15 hover:border-white/35"
                    }`}
                  >
                    <Store size={22} className="text-[#c58b50]" />
                    <span>
                      <span className="block font-serif text-xl">Pickup</span>
                      <span className="mt-1 block text-xs text-white/45">
                        At the roastery · pay when collected
                      </span>
                    </span>
                  </button>
                </div>
              </div>

              <div data-checkout-reveal>
                <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
                  02 / Your details
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field
                    label="First name"
                    name="firstName"
                    value={details.firstName}
                    error={errors.firstName}
                    autoComplete="given-name"
                    placeholder="Ayesha"
                    onChange={updateDetail}
                  />
                  <Field
                    label="Last name"
                    name="lastName"
                    value={details.lastName}
                    error={errors.lastName}
                    autoComplete="family-name"
                    placeholder="Khan"
                    onChange={updateDetail}
                  />
                  <Field
                    label="Email"
                    name="email"
                    type="email"
                    value={details.email}
                    error={errors.email}
                    autoComplete="email"
                    placeholder="you@example.com"
                    onChange={updateDetail}
                  />
                  <Field
                    label="Phone"
                    name="phone"
                    type="tel"
                    value={details.phone}
                    error={errors.phone}
                    autoComplete="tel"
                    placeholder="0300 1234567"
                    onChange={updateDetail}
                  />
                </div>
              </div>

              {fulfillment === "delivery" ? (
                <div data-checkout-address data-checkout-reveal>
                  <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
                    03 / Delivery address
                  </p>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Field
                        label="Street address"
                        name="addressLine1"
                        value={details.addressLine1}
                        error={errors.addressLine1}
                        autoComplete="address-line1"
                        placeholder="House 12, Street 4"
                        onChange={updateDetail}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Field
                        label="Apartment, suite, etc."
                        name="addressLine2"
                        value={details.addressLine2}
                        autoComplete="address-line2"
                        placeholder="Optional"
                        onChange={updateDetail}
                      />
                    </div>
                    <Field
                      label="City"
                      name="city"
                      value={details.city}
                      error={errors.city}
                      autoComplete="address-level2"
                      placeholder="Lahore"
                      onChange={updateDetail}
                    />
                    <Field
                      label="Postal code"
                      name="postalCode"
                      value={details.postalCode}
                      error={errors.postalCode}
                      autoComplete="postal-code"
                      placeholder="54000"
                      onChange={updateDetail}
                    />
                  </div>
                </div>
              ) : (
                <div data-checkout-pickup data-checkout-reveal>
                  <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
                    03 / Pickup details
                  </p>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-3 block text-[10px] uppercase tracking-[0.32em] text-white/45">
                        Pickup location
                      </span>
                      <select
                        name="pickupLocation"
                        value={details.pickupLocation}
                        aria-invalid={Boolean(errors.pickupLocation)}
                        onChange={(event) =>
                          updateDetail("pickupLocation", event.target.value)
                        }
                        className={fieldClass("pickupLocation")}
                      >
                        <option>Ember Roastery — Gulberg</option>
                        <option>Ember Counter — DHA</option>
                        <option>Ember Studio — Cantt</option>
                      </select>
                      {errors.pickupLocation && (
                        <span role="alert" className="mt-2 block text-xs text-red-300">
                          {errors.pickupLocation}
                        </span>
                      )}
                    </label>

                    <label className="block">
                      <span className="mb-3 block text-[10px] uppercase tracking-[0.32em] text-white/45">
                        Pickup time
                      </span>
                      <select
                        name="pickupTime"
                        value={details.pickupTime}
                        aria-invalid={Boolean(errors.pickupTime)}
                        onChange={(event) =>
                          updateDetail("pickupTime", event.target.value)
                        }
                        className={fieldClass("pickupTime")}
                      >
                        <option>In 20 minutes</option>
                        <option>In 45 minutes</option>
                        <option>Tomorrow morning</option>
                      </select>
                      {errors.pickupTime && (
                        <span role="alert" className="mt-2 block text-xs text-red-300">
                          {errors.pickupTime}
                        </span>
                      )}
                    </label>
                  </div>
                  <p className="mt-5 flex items-center gap-3 text-xs text-white/45">
                    <MapPin size={15} className="text-[#c58b50]" />
                    We will have your coffee brewed and waiting.
                  </p>
                </div>
              )}

              <div data-checkout-reveal>
                <p className="mb-5 text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
                  04 / Final notes
                </p>
                <label className="block">
                  <span className="mb-3 block text-[10px] uppercase tracking-[0.32em] text-white/45">
                    Special instructions
                  </span>
                  <textarea
                    name="instructions"
                    rows={4}
                    value={details.instructions}
                    placeholder="Ring the bell twice, extra hot, no coriander..."
                    onChange={(event) =>
                      updateDetail("instructions", event.target.value)
                    }
                    className={`${fieldClass("instructions")} resize-none`}
                  />
                </label>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div
                    className={`rounded-sm border px-5 py-4 transition-colors ${
                      fulfillment === "delivery"
                        ? "border-[#c58b50] bg-[#c58b50]/10"
                        : "border-white/10 opacity-45"
                    }`}
                  >
                    <p className="text-sm text-[#f5e9da]">Cash on delivery</p>
                    <p className="mt-1 text-xs text-white/45">
                      Pay the rider when your coffee arrives.
                    </p>
                  </div>
                  <div
                    className={`rounded-sm border px-5 py-4 transition-colors ${
                      fulfillment === "pickup"
                        ? "border-[#c58b50] bg-[#c58b50]/10"
                        : "border-white/10 opacity-45"
                    }`}
                  >
                    <p className="text-sm text-[#f5e9da]">Pay at pickup</p>
                    <p className="mt-1 text-xs text-white/45">
                      Settle at the counter when you collect.
                    </p>
                  </div>
                </div>
              </div>

              {submissionError && (
                <p
                  role="alert"
                  className="rounded-sm border border-red-400/40 bg-red-400/10 px-5 py-4 text-sm text-red-200"
                >
                  {submissionError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-between rounded-full bg-[#c58b50] px-8 py-5 text-sm font-semibold text-[#100a07] transition-colors hover:bg-[#f5e9da] disabled:cursor-wait disabled:opacity-70"
              >
                <span>
                  {submitting ? "Placing your order…" : `Place order · ${formatPrice(total)}`}
                </span>
                <ArrowRight size={19} />
              </button>
            </div>

            <aside
              data-checkout-reveal
              className="border border-white/10 bg-[#140d09] p-7 md:p-9 lg:sticky lg:top-10"
            >
              <p className="text-[10px] uppercase tracking-[0.4em] text-[#c58b50]">
                Your order
              </p>
              <h2 className="mt-4 font-serif text-4xl">
                {cart.reduce((sum, item) => sum + item.quantity, 0)} coffees
              </h2>

              <div className="mt-8 space-y-6">
                {cart.map((item) => (
                  <article
                    key={item.id}
                    className="flex gap-4 border-b border-white/10 pb-6"
                  >
                    <div className="relative size-20 shrink-0 overflow-hidden bg-[#302018]">
                      <Image
                        src={item.image}
                        alt={item.coffee}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-serif text-xl">{item.coffee}</h3>
                        <span className="text-xs text-white/45">×{item.quantity}</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-white/45">
                        {item.size} · {item.strength}
                        <br />
                        {item.milk} · {item.sugar} tsp sugar
                      </p>
                      <p className="mt-3 text-sm text-[#c58b50]">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-8 space-y-3 text-sm text-white/50">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span data-testid="checkout-subtotal">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery</span>
                  <span data-testid="checkout-delivery">
                    {fulfillment === "pickup"
                      ? "Free"
                      : deliveryFee === 0
                        ? "Free"
                        : formatPrice(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Payment</span>
                  <span data-testid="checkout-payment">{paymentLabel}</span>
                </div>
              </div>

              <div className="mt-7 flex items-baseline justify-between border-t border-white/10 pt-6">
                <span className="font-serif text-2xl">Total</span>
                <span
                  data-testid="checkout-total"
                  aria-live="polite"
                  className="font-serif text-4xl text-[#c58b50]"
                >
                  {formatPrice(total)}
                </span>
              </div>

              <p className="mt-6 text-xs leading-relaxed text-white/35">
                {fulfillment === "delivery" && deliveryFee > 0
                  ? `Free delivery on orders above ${formatPrice(FREE_DELIVERY_THRESHOLD)}.`
                  : "No payment is taken online in this demo."}
              </p>
            </aside>
          </form>
        </section>
      )}
    </main>
  );
}
