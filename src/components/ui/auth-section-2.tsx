"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, CheckCircle2, LogOut, Sparkles } from "lucide-react";
import { IMAGES } from "../../data/products";
import { MemberProfile } from "../../types/store";

interface AuthSectionTwoProps {
  member?: MemberProfile | null;
  onAuthenticate?: (profile: MemberProfile) => void;
  onSignOut?: () => void;
  onBrowseShop?: () => void;
}

const ATELIER_IMAGES = [
  IMAGES.gownEmeraldVelvet,
  IMAGES.frockIvoryFloral,
  IMAGES.sareeRoyalPeacock,
  IMAGES.bridalGoldZardozi,
];

const ATELIER_NOTES = [
  "Emerald Velvet Couture Gown — Sculpted jewel-tone silk velvet finished with hand-guided antique gold zardozi across the shoulders.",
  "Ivory Floral Anarkali Frock — Sunlit 24-kali silk flare with delicate resham embroidery and a floating sheer organza dupatta.",
  "Neelambari Royal Peacock Katan — Midnight sapphire silk saree woven with antique gold peacock medallions on a traditional loom.",
  "Garnet Bridal Zardozi Drape — Deep maroon heirloom silk edged in hand-knotted fringe tassels and pearl-gold zardozi craft.",
];

export default function AuthSectionTwo({
  member,
  onAuthenticate,
  onSignOut,
  onBrowseShop,
}: AuthSectionTwoProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [optOut, setOptOut] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % ATELIER_IMAGES.length);
    }, 3200);

    return () => window.clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanEmail = email.trim();
    if (!cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (mode === "signup" && !acceptedTerms) {
      setError("Please accept the Terms and Privacy Policy to continue.");
      return;
    }

    const derivedFirst =
      firstName.trim() || cleanEmail.split("@")[0].replace(/[._-]/g, " ");
    onAuthenticate?.({
      firstName: derivedFirst.charAt(0).toUpperCase() + derivedFirst.slice(1),
      lastName: lastName.trim(),
      email: cleanEmail,
      marketingOptOut: optOut,
      joinedAt: new Date().toISOString(),
    });
  };

  const handleQuickDemoAuth = (provider: "Google" | "Apple") => {
    onAuthenticate?.({
      firstName: "Aanya",
      lastName: provider === "Google" ? "Verma" : "Kapoor",
      email:
        provider === "Google"
          ? "aanya.verma@yashikaboutique.in"
          : "aanya.kapoor@yashikaboutique.in",
      marketingOptOut: false,
      joinedAt: new Date().toISOString(),
    });
  };

  return (
    <section className="min-h-[calc(100vh-72px)] bg-[#F3F0E7] p-3 sm:p-5 text-[#10201F] antialiased">
      <div className="mx-auto grid max-w-[1380px] min-h-[calc(100vh-112px)] gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Left: Dark Peacock Atelier Editorial Showcase (below form on mobile) */}
        <div className="order-2 lg:order-1 relative flex min-h-0 justify-center overflow-hidden rounded-[22px] bg-[#0F1D1C] px-5 py-8 text-[#F3F0E7] sm:px-10 lg:py-14 border border-white/10 shadow-[0_28px_70px_rgba(15,29,28,0.28)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-[radial-gradient(ellipse_55%_75%_at_50%_28%,rgba(243,240,231,0.24),rgba(226,184,90,0.08)_46%,transparent_76%)]"
          />
          <div className="relative z-10 flex w-full max-w-[500px] flex-col items-center">
            <img
              src="/assets/aistudio/yashika_boutique_no_background_eb08659a.webp"
              alt="Yashika Boutique"
              draggable={false}
              className="h-20 w-auto drop-shadow-[0_10px_28px_rgba(226,184,90,0.34)]"
            />

            <div className="relative mt-7 grid w-full grid-cols-[1.5fr_1fr] gap-2.5 rounded-md">
              <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14 bg-gradient-to-b from-[#0F1D1C]/80 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-[#0F1D1C]/85 to-transparent" />
              <ImageTile
                src={ATELIER_IMAGES[0]}
                alt="Emerald Velvet Couture Gown"
                active={activeIndex === 0}
                className="row-span-2 h-[200px] sm:h-[268px]"
                objectPositionClass="object-[center_18%]"
              />
              <ImageTile
                src={ATELIER_IMAGES[1]}
                alt="Ivory Floral Anarkali Frock"
                active={activeIndex === 1}
                className="h-[95px] sm:h-[129px]"
                objectPositionClass="object-[center_20%]"
              />
              <ImageTile
                src={ATELIER_IMAGES[3]}
                alt="Garnet Bridal Zardozi Drape"
                active={activeIndex === 3}
                className="h-[95px] sm:h-[129px]"
                objectPositionClass="object-[center_52%]"
              />
              <ImageTile
                src={ATELIER_IMAGES[2]}
                alt="Neelambari Royal Peacock Katan"
                active={activeIndex === 2}
                className="col-span-2 h-[96px] sm:h-[126px]"
                objectPositionClass="object-[center_28%]"
              />
            </div>

            <div className="mt-6 w-full rounded-[14px] border border-dashed border-[#E2B85A]/35 bg-white/[0.03] px-5 py-4">
              <div className="flex items-end gap-4">
                <p className="line-clamp-3 flex-1 text-[12px] leading-[1.55] text-[#F3F0E7]/72">
                  <span className="font-mono-label text-[9.5px] text-[#E2B85A] mr-2">
                    Atelier 0{activeIndex + 1}
                  </span>
                  {ATELIER_NOTES[activeIndex]}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((c) => (c + 1) % ATELIER_IMAGES.length)
                  }
                  aria-label="Next atelier highlight"
                  className="grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] border-[#E8C35F] hover:border-[#FAF0B8] bg-[#D4AF37]/28 text-[#F6DF8F] transition-colors hover:bg-[#E2B85A] hover:text-[#10201F] cursor-pointer shadow-[0_4px_14px_rgba(184,134,42,0.28)]"
                >
                  <ArrowRight className="size-4" />
                </button>
              </div>
            </div>

            <p className="mt-7 max-w-[320px] text-center font-serif-display text-[28px] leading-[1.12] text-[#F3F0E7]">
              A private atelier account for saved sizes, wishlists &amp; bridal notes
            </p>

            <div className="mt-auto flex gap-2 pt-7">
              {ATELIER_NOTES.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className={`h-1 rounded-full transition-all cursor-pointer ${
                    activeIndex === index
                      ? "w-10 bg-[#E2B85A]"
                      : "w-4 bg-[#F3F0E7]/30 hover:bg-[#F3F0E7]/55"
                  }`}
                  aria-label={`Show look ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Member Account Form or Signed-In Profile (first on mobile) */}
        <div className="order-1 lg:order-2 flex min-h-0 items-center justify-center rounded-[22px] border border-[var(--line)] bg-white/60 px-5 py-9 sm:px-10 lg:px-14 xl:px-20">
          {member ? (
            <div className="mx-auto w-full max-w-[460px] text-center">
              <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-[#0E7A5F]/12 text-[#0E7A5F]">
                <CheckCircle2 className="size-7" />
              </div>
              <p className="font-mono-label text-[10px] text-[var(--gold)]">
                Private Atelier Member
              </p>
              <h1 className="mt-2 font-serif-display text-[44px] leading-none text-[var(--ink)]">
                Welcome back, {member.firstName}
              </h1>
              <p className="mt-3 text-[14px] text-[var(--ink-2)]">
                Signed in as <strong className="text-[var(--ink)]">{member.email}</strong>.
                Your saved measurements, bag, and heirloom wishlist are synced privately on this device.
              </p>

              <div className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--paper)] p-5 text-left space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="font-mono-label text-[9px] text-[var(--ink-3)]">
                    Member Privilege
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#0E7A5F] font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    Code PEACOCK10
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-label text-[9px] text-[var(--ink-3)]">
                    Complimentary Service
                  </span>
                  <span className="text-[var(--ink)]">Delhi NCR Fall &amp; Pico</span>
                </div>
              </div>

              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={onBrowseShop}
                  className="peacock-gold-btn flex-1 rounded-full py-3 px-6 text-[13.5px] font-semibold cursor-pointer"
                >
                  Explore collection
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="frosted-pill inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-mono-label text-[10px] font-semibold text-[#6E4D11] hover:text-[#10201F] cursor-pointer transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-[490px] text-center">
              <div className="inline-flex rounded-full border-[1.5px] border-[#C99A2E] bg-[#FAF4E3]/90 p-1 mb-6 shadow-[0_4px_14px_rgba(184,134,42,0.16)]">
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                  }}
                  className={`rounded-full px-4 py-1.5 font-mono-label text-[9.5px] cursor-pointer transition-colors ${
                    mode === "signup"
                      ? "bg-[#0F1D1C] text-[#F3F0E7]"
                      : "text-[var(--ink-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  Create account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("signin");
                    setError(null);
                  }}
                  className={`rounded-full px-4 py-1.5 font-mono-label text-[9.5px] cursor-pointer transition-colors ${
                    mode === "signin"
                      ? "bg-[#0F1D1C] text-[#F3F0E7]"
                      : "text-[var(--ink-2)] hover:text-[var(--ink)]"
                  }`}
                >
                  Sign in
                </button>
              </div>

              <h1 className="font-serif-display text-[40px] sm:text-[48px] font-normal leading-[1.0] text-[var(--ink)]">
                {mode === "signup" ? "Join the Yashika Atelier" : "Welcome back"}
              </h1>
              <p className="mt-2.5 text-[13.5px] text-[var(--ink-2)]">
                Save custom measurements, track orders, and unlock early loom releases.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <SocialButton
                  icon={<GoogleIcon />}
                  label="Continue with Google"
                  onClick={() => handleQuickDemoAuth("Google")}
                />
                <SocialButton
                  icon={<AppleIcon />}
                  label="Continue with Apple"
                  onClick={() => handleQuickDemoAuth("Apple")}
                />
              </div>

              <div className="my-7 flex items-center gap-4 font-mono-label text-[9.5px] text-[var(--ink-3)]">
                <div className="h-px flex-1 bg-[var(--line)]" />
                or email
                <div className="h-px flex-1 bg-[var(--line)]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-left">
                {mode === "signup" && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FieldBox
                      label="First Name"
                      placeholder="Aanya"
                      value={firstName}
                      onChange={setFirstName}
                    />
                    <FieldBox
                      label="Last Name"
                      placeholder="Verma"
                      value={lastName}
                      onChange={setLastName}
                    />
                  </div>
                )}

                <FieldBox
                  label="Email"
                  placeholder="you@example.com"
                  type="email"
                  value={email}
                  onChange={setEmail}
                />
                <FieldBox
                  label="Password"
                  placeholder="At least 6 characters"
                  type="password"
                  value={password}
                  onChange={setPassword}
                />

                {mode === "signup" && (
                  <div className="space-y-2.5 pt-2 text-[12px] leading-[1.45] text-[var(--ink-3)]">
                    <CheckboxLine checked={optOut} onChange={setOptOut}>
                      I prefer not to receive seasonal loom release emails.
                    </CheckboxLine>
                    <CheckboxLine
                      checked={acceptedTerms}
                      onChange={setAcceptedTerms}
                    >
                      I agree to the Yashika Boutique{" "}
                      <span className="font-medium text-[var(--ink)] underline underline-offset-2">
                        Terms of Service
                      </span>{" "}
                      and{" "}
                      <span className="font-medium text-[var(--ink)] underline underline-offset-2">
                        Privacy Policy
                      </span>
                      .
                    </CheckboxLine>
                  </div>
                )}

                {error && (
                  <p className="text-[12.5px] text-[#8E191B] font-medium pt-1">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="peacock-gold-btn mt-5 flex h-12 w-full items-center justify-center rounded-full text-[13.5px] font-bold cursor-pointer"
                >
                  {mode === "signup" ? "Create atelier account" : "Sign in to atelier"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ImageTile({
  src,
  alt,
  active,
  className,
  objectPositionClass = "object-top",
}: {
  src: string;
  alt: string;
  active: boolean;
  className: string;
  objectPositionClass?: string;
}) {
  return (
    <div
      className={`${className} relative overflow-visible rounded-lg ${
        active ? "z-10" : "z-0"
      }`}
    >
      <img
        src={src}
        alt={alt}
        className={`h-full w-full rounded-lg object-cover ${objectPositionClass} transition-opacity duration-700 ${
          active ? "opacity-100" : "opacity-40"
        }`}
      />
      <FocusCorners active={active} />
    </div>
  );
}

function FocusCorners({ active }: { active: boolean }) {
  const baseClass = `pointer-events-none absolute h-4 w-4 border-[#E2B85A]/80 transition-all duration-500 ease-out ${
    active ? "translate-x-0 translate-y-0 opacity-100" : "opacity-0"
  }`;

  return (
    <>
      <div
        className={`${baseClass} -left-1.5 -top-1.5 border-l border-t ${
          active ? "" : "-translate-x-2 -translate-y-2"
        }`}
      />
      <div
        className={`${baseClass} -right-1.5 -top-1.5 border-r border-t ${
          active ? "" : "translate-x-2 -translate-y-2"
        }`}
      />
      <div
        className={`${baseClass} -bottom-1.5 -left-1.5 border-b border-l ${
          active ? "" : "-translate-x-2 translate-y-2"
        }`}
      />
      <div
        className={`${baseClass} -bottom-1.5 -right-1.5 border-b border-r ${
          active ? "" : "translate-x-2 translate-y-2"
        }`}
      />
    </>
  );
}

function SocialButton({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-10 items-center justify-center gap-2 rounded-full border-[1.5px] border-[#C99A2E] hover:border-[#E8C35F] bg-[linear-gradient(180deg,#FDF8E9,#F2E5BC)] hover:bg-[linear-gradient(180deg,#FAF0CE,#EED898)] px-4 text-[12.5px] font-semibold text-[#10201F] transition-all cursor-pointer shadow-[inset_0_1px_0_rgba(255,251,228,0.85),0_4px_12px_rgba(184,134,42,0.14)]"
    >
      <span className="shrink-0">{icon}</span>
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
}

function FieldBox({
  label,
  placeholder,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
  type?: string;
}) {
  return (
    <label className="flex h-12 items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-white px-4 text-[13.5px] focus-within:border-[#0E7A5F] transition-colors">
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-[var(--ink)] outline-none placeholder:text-[var(--ink-3)]/70"
      />
      <span className="shrink-0 font-mono-label text-[8.5px] text-[var(--ink-3)]">
        {label}
      </span>
    </label>
  );
}

function CheckboxLine({
  children,
  checked,
  onChange,
}: {
  children: ReactNode;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-2.5 cursor-pointer">
      <span className="relative mt-0.5 size-3.5 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer size-full appearance-none rounded-[3px] border border-[var(--line)] bg-white checked:border-[#0F1D1C] checked:bg-[#0F1D1C] cursor-pointer"
        />
        <svg
          viewBox="0 0 12 12"
          className="pointer-events-none absolute inset-0 hidden size-full p-px text-[#E2B85A] peer-checked:block"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3 6.2 5 8.1 9 3.9"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span>{children}</span>
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84Z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
        fill="#EB4335"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M17.05 12.54c-.03-3.02 2.47-4.47 2.58-4.54-1.41-2.06-3.6-2.34-4.38-2.37-1.86-.19-3.64 1.1-4.58 1.1-.95 0-2.42-1.07-3.98-1.04-2.05.03-3.94 1.19-4.99 3.02-2.13 3.69-.54 9.16 1.53 12.15 1.01 1.46 2.22 3.1 3.81 3.04 1.53-.06 2.11-.99 3.96-.99s2.37.99 3.99.96c1.65-.03 2.69-1.49 3.69-2.96 1.16-1.69 1.64-3.33 1.66-3.41-.04-.02-3.2-1.23-3.24-4.87ZM14.03 3.66c.84-1.02 1.41-2.43 1.25-3.84-1.21.05-2.68.81-3.55 1.83-.78.9-1.46 2.34-1.28 3.72 1.35.1 2.73-.69 3.58-1.71Z" />
    </svg>
  );
}
