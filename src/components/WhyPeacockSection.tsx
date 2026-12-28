import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { RoutePath } from '../types/store';

interface WhyPeacockSectionProps {
  onNavigate: (route: RoutePath) => void;
}

const FAN_ANGLES = [-75, -56, -37, -18, 0, 18, 37, 56, 75];

export const WhyPeacockSection: React.FC<WhyPeacockSectionProps> = ({
  onNavigate,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.18 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="why-peacock"
      ref={sectionRef}
      className="why-section w-full py-14 sm:py-28 px-4 sm:px-8 lg:px-12"
      aria-labelledby="why-peacock-heading"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Two-column editorial header */}
        <div
          className={`note-reveal ${inView ? 'is-in' : ''} grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 lg:gap-16 items-end mb-14`}
          style={{ '--nd': 0 } as React.CSSProperties}
        >
          <div>
            <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-4">
              <span className="text-[var(--gold)]">04</span> Field Notes — Why a Peacock
            </p>
            <h2
              id="why-peacock-heading"
              className="font-serif-display font-normal text-[var(--ink)] leading-[0.94] tracking-[-0.015em]"
              style={{
                fontSize: 'clamp(40px, 5.2vw, 78px)',
                textWrap: 'balance',
              }}
            >
              It lands, it settles, then opens in full colour.
            </h2>
          </div>

          <p className="text-[16px] leading-[1.68] text-[var(--ink-2)] max-w-[44ch] lg:pb-2">
            A peacock doesn’t show everything at once. It lands, settles, and
            only then opens the whole display in one move — which is exactly how
            every heirloom silk saree at Yashika Boutique is woven and draped.
          </p>
        </div>

        {/* Bento Grid (1.35fr 1fr 1fr, 16px gap) */}
        <div
          className="why-bento-grid grid gap-4"
          style={{ gridTemplateColumns: '1.35fr 1fr 1fr' }}
        >
          {/* NOTE 01 · ANATOMY — Dark, spanning two rows */}
          <article
            className={`note-reveal note-dark-card why-span-2-row row-span-2 p-7 sm:p-8 flex flex-col justify-between min-h-[420px] ${
              inView ? 'is-in' : ''
            }`}
            style={{ '--nd': 1 } as React.CSSProperties}
          >
            <div>
              <p className="font-mono-label text-[10px] text-[#E2B85A] mb-3">
                Note 01 · Anatomy
              </p>
              <h3 className="font-serif-display text-[32px] sm:text-[38px] leading-[1.02] text-[#F3F0E7]">
                The tail isn’t actually the tail
              </h3>
              <p className="mt-4 text-[14.5px] leading-[1.65] text-[#F3F0E7]/75 max-w-[38ch]">
                The train is elongated upper-tail coverts; the real tail sits
                underneath and props it up. Like a saree’s hidden korvai weave,
                quiet structure creates the effortless display.
              </p>
            </div>

            {/* Interactive SVG fan from REST to DISPLAY */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <div className="flex items-center justify-between font-mono-label text-[9px] text-[#F3F0E7]/55 mb-2">
                <span>Rest</span>
                <span>Display</span>
              </div>
              <svg
                viewBox="0 0 320 175"
                className="w-full h-auto"
                aria-label="Diagram of peacock fan opening"
              >
                {/* Ground arc */}
                <path
                  d="M28 156 A132 132 0 0 1 292 156"
                  fill="none"
                  stroke="rgba(226,184,90,0.22)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                {FAN_ANGLES.map((angle, idx) => {
                  const rad = ((angle - 90) * Math.PI) / 180;
                  const len = idx % 2 === 0 ? 124 : 106;
                  const x2 = 160 + Math.cos(rad) * len;
                  const y2 = 156 + Math.sin(rad) * len;
                  return (
                    <g key={angle}>
                      <line
                        x1="160"
                        y1="156"
                        x2={x2}
                        y2={y2}
                        stroke={idx % 2 === 0 ? '#E2B85A' : '#0E7A5F'}
                        strokeWidth={idx === 4 ? '1.8' : '1.2'}
                        className="fan-feather-stroke"
                        style={{
                          transitionDelay: `${idx * 90 + 140}ms`,
                        }}
                      />
                      <g
                        className="fan-eye"
                        style={{
                          transitionDelay: `${idx * 90 + 520}ms`,
                        }}
                      >
                        <circle
                          cx={x2}
                          cy={y2}
                          r={idx % 2 === 0 ? 9 : 7}
                          fill="#B8862A"
                        />
                        <circle
                          cx={x2}
                          cy={y2}
                          r={idx % 2 === 0 ? 5.8 : 4.4}
                          fill="#0E7A5F"
                        />
                        <circle
                          cx={x2}
                          cy={y2}
                          r={idx % 2 === 0 ? 2.8 : 2.1}
                          fill="#1F55A8"
                        />
                      </g>
                    </g>
                  );
                })}
                <circle cx="160" cy="156" r="5" fill="#F3F0E7" />
              </svg>
            </div>
          </article>

          {/* NOTE 02 · COLOUR — Light */}
          <article
            className={`note-reveal note-light-card p-7 flex flex-col justify-between ${
              inView ? 'is-in' : ''
            }`}
            style={{ '--nd': 2 } as React.CSSProperties}
          >
            <div>
              <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
                Note 02 · Colour
              </p>
              <h3 className="font-serif-display text-[28px] leading-[1.06] text-[var(--ink)]">
                That blue isn’t pigment
              </h3>
              <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ink-2)]">
                It’s structural colour — microscopic crystal lattices reflecting
                cobalt, emerald, and bronze as the silk catches light.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2.5">
              {[
                { name: 'Cobalt', hex: '#1F55A8' },
                { name: 'Emerald', hex: '#0E7A5F' },
                { name: 'Bronze', hex: '#B8862A' },
              ].map((sw) => (
                <div key={sw.name} className="group">
                  <div
                    className="colour-swatch h-14 w-full rounded-[12px] border border-black/10"
                    style={{ backgroundColor: sw.hex }}
                  />
                  <span className="mt-1.5 block font-mono-label text-[9px] text-[var(--ink-3)]">
                    {sw.name}
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* NOTE 03 · RENEWAL — Light */}
          <article
            className={`note-reveal note-light-card p-7 flex flex-col justify-between ${
              inView ? 'is-in' : ''
            }`}
            style={{ '--nd': 3 } as React.CSSProperties}
          >
            <div>
              <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
                Note 03 · Renewal
              </p>
              <h3 className="font-serif-display text-[28px] leading-[1.06] text-[var(--ink)]">
                A new train every year
              </h3>
              <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ink-2)]">
                He sheds it after every breeding season and regrows it stronger.
                Seasonal collections follow the same quiet rhythm.
              </p>
            </div>

            <p className="mt-6 pt-4 border-t border-[var(--line)] font-mono-label text-[9.5px] text-[var(--emerald)]">
              → Refresh the drape, keep the craft
            </p>
          </article>

          {/* NOTE 04 · HOME — Light, spanning two columns */}
          <article
            className={`note-reveal note-light-card why-span-2-col col-span-2 p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${
              inView ? 'is-in' : ''
            }`}
            style={{ '--nd': 4 } as React.CSSProperties}
          >
            <div className="max-w-[420px]">
              <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
                Note 04 · Home
              </p>
              <h3 className="font-serif-display text-[30px] leading-[1.05] text-[var(--ink)]">
                India’s national bird
              </h3>
              <p className="mt-3 text-[14px] leading-[1.65] text-[var(--ink-2)]">
                Officially honoured since 1963 — woven into Kanchipuram temple
                borders, Varanasi bridal brocades, and the heritage crest of
                Yashika Boutique.
              </p>
            </div>

            {/* Slowly rotating concentric eye-spot SVG */}
            <div className="shrink-0 self-center">
              <svg
                viewBox="0 0 120 120"
                className="w-24 h-24 sm:w-28 sm:h-28 eye-spin"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="#B8862A"
                  strokeWidth="1.2"
                  strokeDasharray="6 6"
                  opacity="0.7"
                />
                <circle cx="60" cy="60" r="40" fill="none" stroke="#B8862A" strokeWidth="1.4" />
                <circle cx="60" cy="60" r="29" fill="none" stroke="#0E7A5F" strokeWidth="1.6" />
                <circle
                  cx="60"
                  cy="60"
                  r="19"
                  fill="none"
                  stroke="#1F55A8"
                  strokeWidth="1.6"
                  strokeDasharray="10 4"
                />
                <circle cx="60" cy="60" r="10" fill="#1F55A8" />
                <circle cx="57" cy="57" r="2.6" fill="#F3F0E7" opacity="0.7" />
              </svg>
            </div>
          </article>
        </div>

        {/* Dark 4-column Stats Band */}
        <div
          className={`note-reveal ${inView ? 'is-in' : ''} mt-6 rounded-[24px] bg-[var(--panel)] border border-white/10 p-5 sm:p-10 shadow-xl`}
          style={{ '--nd': 5 } as React.CSSProperties}
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-0 lg:divide-x divide-white/10">
            {/* Stat 1: TRAIN ~1.5 m */}
            <div className="lg:pr-8">
              <p className="font-mono-label text-[9.5px] text-[#F3F0E7]/55">
                Train
              </p>
              <p className="font-serif-display text-[36px] sm:text-[42px] leading-none text-[#F3F0E7] mt-2 tabular-nums">
                ~1.5 m
              </p>
              <div className="mt-5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div className="ruler-fill h-full rounded-full bg-gradient-to-r from-[#B8862A] to-[#E2B85A]" />
              </div>
              <div className="flex justify-between mt-1.5 font-mono-label text-[8px] text-[#F3F0E7]/40 tabular-nums">
                <span>0</span>
                <span>0.8 m</span>
                <span>1.8 m</span>
              </div>
            </div>

            {/* Stat 2: EYE-SPOTS 150+ */}
            <div className="lg:px-8">
              <p className="font-mono-label text-[9.5px] text-[#F3F0E7]/55">
                Eye-spots
              </p>
              <p className="font-serif-display text-[36px] sm:text-[42px] leading-none text-[#F3F0E7] mt-2 tabular-nums">
                150+
              </p>
              <div className="mt-5 flex items-center gap-2.5" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((d) => (
                  <span
                    key={d}
                    className="stat-dot w-4 h-4 rounded-full border border-[#E2B85A]/50 bg-[#0E7A5F] flex items-center justify-center"
                    style={{ transitionDelay: `${260 + d * 110}ms` }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1F55A8]" />
                  </span>
                ))}
              </div>
            </div>

            {/* Stat 3: COLOUR Zero pigment */}
            <div className="lg:px-8">
              <p className="font-mono-label text-[9.5px] text-[#F3F0E7]/55">
                Colour
              </p>
              <p className="font-serif-display text-[36px] sm:text-[42px] leading-none text-[#F3F0E7] mt-2">
                Zero
              </p>
              <p className="text-[11px] text-[#F3F0E7]/55 mt-1">
                blue pigment
              </p>
              <div className="shimmer-bar mt-3 h-2 w-full rounded-full" />
            </div>

            {/* Stat 4: DISPLAY One fan */}
            <div className="lg:pl-8">
              <p className="font-mono-label text-[9.5px] text-[#F3F0E7]/55">
                Display
              </p>
              <p className="font-serif-display italic text-[36px] sm:text-[42px] leading-none text-[#E2B85A] mt-2">
                One fan
              </p>
              <svg
                viewBox="0 0 140 34"
                className="mt-3 w-full max-w-[140px] h-auto"
                aria-hidden="true"
              >
                <path
                  d="M8 28 Q 70 -10 132 28"
                  fill="none"
                  stroke="#E2B85A"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="stat-arc"
                />
              </svg>
            </div>
          </div>

          {/* Closing line + Gold CTA */}
          <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <p className="font-serif-display text-[26px] sm:text-[32px] leading-tight text-[#F3F0E7]">
              Pick a weave. Drape the heritage.{' '}
              <em className="italic text-[#E2B85A]">Open it in full colour.</em>
            </p>
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="peacock-gold-btn inline-flex items-center gap-3 rounded-full pl-6 pr-2.5 py-2.5 text-[13px] font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <span>Browse sarees</span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#10201F] text-[#F3F0E7]">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
