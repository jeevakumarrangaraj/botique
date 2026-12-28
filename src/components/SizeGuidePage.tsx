import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookmarkCheck, Ruler, Sparkles } from 'lucide-react';

interface SizeGuidePageProps {
  onBrowseShop: () => void;
}

type Unit = 'in' | 'cm';
type GarmentKind = 'Saree' | 'Gown' | 'Anarkali Frock' | 'Modern Dress' | 'Bridal Lehenga';

interface SavedMeasurements {
  unit: Unit;
  garment: GarmentKind;
  bust: number;
  waist: number;
  hip: number;
  heightCm: number;
  heelIn: number;
}

const STORAGE_KEY = 'yb_measurements_v1';

const GARMENTS: GarmentKind[] = [
  'Saree',
  'Gown',
  'Anarkali Frock',
  'Modern Dress',
  'Bridal Lehenga',
];

const SIZE_CHART_IN = [
  { size: 'XS', uk: '6', bust: '32"', waist: '25"', hip: '35"', shoulder: '13.5"' },
  { size: 'S', uk: '8', bust: '34"', waist: '27"', hip: '37"', shoulder: '14"' },
  { size: 'M', uk: '10', bust: '36"', waist: '29"', hip: '39"', shoulder: '14.5"' },
  { size: 'L', uk: '12', bust: '38"', waist: '31"', hip: '41"', shoulder: '15"' },
  { size: 'XL', uk: '14', bust: '40"', waist: '33"', hip: '43"', shoulder: '15.5"' },
  { size: 'XXL', uk: '16', bust: '43"', waist: '36"', hip: '46"', shoulder: '16"' },
];

const SIZE_CHART_CM = [
  { size: 'XS', uk: '6', bust: '81 cm', waist: '64 cm', hip: '89 cm', shoulder: '34.5 cm' },
  { size: 'S', uk: '8', bust: '86 cm', waist: '69 cm', hip: '94 cm', shoulder: '35.5 cm' },
  { size: 'M', uk: '10', bust: '91 cm', waist: '74 cm', hip: '99 cm', shoulder: '37 cm' },
  { size: 'L', uk: '12', bust: '97 cm', waist: '79 cm', hip: '104 cm', shoulder: '38 cm' },
  { size: 'XL', uk: '14', bust: '102 cm', waist: '84 cm', hip: '109 cm', shoulder: '39.5 cm' },
  { size: 'XXL', uk: '16', bust: '109 cm', waist: '91 cm', hip: '117 cm', shoulder: '40.5 cm' },
];

function readSaved(): SavedMeasurements | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedMeasurements;
  } catch {
    return null;
  }
}

export const SizeGuidePage: React.FC<SizeGuidePageProps> = ({ onBrowseShop }) => {
  const saved = useMemo(() => (typeof window !== 'undefined' ? readSaved() : null), []);

  const [unit, setUnit] = useState<Unit>(saved?.unit || 'in');
  const [garment, setGarment] = useState<GarmentKind>(saved?.garment || 'Gown');
  const [bust, setBust] = useState<number>(saved?.bust ?? 35);
  const [waist, setWaist] = useState<number>(saved?.waist ?? 28);
  const [hip, setHip] = useState<number>(saved?.hip ?? 38);
  const [heightCm, setHeightCm] = useState<number>(saved?.heightCm ?? 164);
  const [heelIn, setHeelIn] = useState<number>(saved?.heelIn ?? 2.5);
  const [savedNotice, setSavedNotice] = useState(false);

  // Convert displayed values cleanly when switching unit
  const handleUnitChange = (nextUnit: Unit) => {
    if (nextUnit === unit) return;
    if (nextUnit === 'cm') {
      setBust((v) => Math.round(v * 2.54));
      setWaist((v) => Math.round(v * 2.54));
      setHip((v) => Math.round(v * 2.54));
    } else {
      setBust((v) => Math.round(v / 2.54));
      setWaist((v) => Math.round(v / 2.54));
      setHip((v) => Math.round(v / 2.54));
    }
    setUnit(nextUnit);
  };

  // Compute recommendation using normalized inches
  const recommendation = useMemo(() => {
    const bustIn = unit === 'in' ? bust : bust / 2.54;
    const waistIn = unit === 'in' ? waist : waist / 2.54;
    const hipIn = unit === 'in' ? hip : hip / 2.54;

    const score = Math.max(
      bustIn - 32,
      (waistIn - 25) * 1.05,
      (hipIn - 35) * 0.9
    );

    let size = 'M';
    let fitNote = 'Balanced tailored silhouette with clean ease.';
    if (score <= 0.8) {
      size = 'XS';
      fitNote = 'Petite close-cut bodice with crisp darts.';
    } else if (score <= 2.6) {
      size = 'S';
      fitNote = 'Refined fitted torso with natural waist cinch.';
    } else if (score <= 4.6) {
      size = 'M';
      fitNote = 'Classic atelier block with effortless armhole ease.';
    } else if (score <= 6.6) {
      size = 'L';
      fitNote = 'Comfort-draped bodice with generous 1.5" seam allowance.';
    } else if (score <= 8.8) {
      size = 'XL';
      fitNote = 'Sculpted supportive lining with 2" custom alteration margin.';
    } else {
      size = 'XXL';
      fitNote = 'Bespoke couture grading recommended for seamless shoulder lift.';
    }

    const heightIn = heightCm / 2.54;
    const fullLengthIn = Math.round(heightIn * 0.72 + heelIn + (garment === 'Saree' ? -15 : 6));
    const sareePetticoatIn = Math.round(heightIn * 0.57 + heelIn - 1);
    const blouseLengthIn = heightCm < 158 ? 13.5 : heightCm < 168 ? 14.5 : 15.5;

    let lengthAdvice = '';
    if (garment === 'Saree') {
      lengthAdvice = `Petticoat drop ${sareePetticoatIn}" (${Math.round(sareePetticoatIn * 2.54)} cm) · Blouse length ${blouseLengthIn}"`;
    } else if (garment === 'Anarkali Frock') {
      lengthAdvice = `Floor-grazing kalidar length ${fullLengthIn}" (${Math.round(fullLengthIn * 2.54)} cm) with ${heelIn}" heel clearance`;
    } else if (garment === 'Modern Dress') {
      lengthAdvice = `Midi/maxi waterfall drop ${fullLengthIn - 5}" (${Math.round((fullLengthIn - 5) * 2.54)} cm)`;
    } else {
      lengthAdvice = `Custom hem length ${fullLengthIn}" (${Math.round(fullLengthIn * 2.54)} cm) paired with ${heelIn}" heels`;
    }

    const drapeTip =
      garment === 'Saree'
        ? 'Opt for 6–7 crisp 5-inch waist pleats; our complimentary fall & pico finishing adjusts cleanly to your heel height.'
        : garment === 'Gown'
        ? 'We leave an invisible 2-inch interior hem facing so your gown can be re-pinned for flats or stilettos.'
        : garment === 'Anarkali Frock'
        ? 'Choose a slightly snugger waist seam so the 24-kali flare blooms evenly from just beneath the ribs.'
        : garment === 'Modern Dress'
        ? 'Fluid crepe naturally relaxes 0.5" at the hips — stay true to your calculated waist size.'
        : 'For bridal lehengas, share your exact navel-to-floor length with heels during checkout for custom can-can layering.';

    return {
      size,
      fitNote,
      lengthAdvice,
      drapeTip,
      blouseLengthIn,
    };
  }, [unit, bust, waist, hip, heightCm, heelIn, garment]);

  useEffect(() => {
    if (!savedNotice) return;
    const t = window.setTimeout(() => setSavedNotice(false), 2600);
    return () => window.clearTimeout(t);
  }, [savedNotice]);

  const handleSave = () => {
    try {
      const payload: SavedMeasurements = {
        unit,
        garment,
        bust,
        waist,
        hip,
        heightCm,
        heelIn,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setSavedNotice(true);
    } catch {
      // ignore quota error
    }
  };

  const chart = unit === 'in' ? SIZE_CHART_IN : SIZE_CHART_CM;

  return (
    <main className="min-h-[85vh] bg-[var(--paper)] py-12 sm:py-16 px-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1220px]">
        {/* Header */}
        <div className="pb-10 border-b border-[var(--line)]">
          <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
            <span className="text-[var(--gold)]">Atelier Utility</span> · Size, Drape &amp; Fit Calculator
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h1
              className="font-serif-display font-normal text-[var(--ink)] leading-[0.95]"
              style={{ fontSize: 'clamp(40px, 5vw, 66px)' }}
            >
              Find Your Exact Silhouette
            </h1>
            <div className="inline-flex rounded-full border border-[#C9A043]/80 bg-white/70 p-1 self-start">
              {(['in', 'cm'] as Unit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handleUnitChange(u)}
                  className={`px-4 py-1.5 rounded-full font-mono-label text-[10px] cursor-pointer transition-colors ${
                    unit === u
                      ? 'bg-[var(--panel)] text-[#F3F0E7] border border-[#E2B85A]/75'
                      : 'text-[var(--ink-2)] hover:text-[var(--ink)]'
                  }`}
                >
                  {u === 'in' ? 'Inches' : 'Centimetres'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Calculator Grid */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-8 items-start">
          {/* Left Inputs */}
          <div className="rounded-[24px] border border-[var(--line)] bg-white/65 p-6 sm:p-8 space-y-6">
            <div>
              <p className="font-mono-label text-[9.5px] text-[var(--ink-3)] mb-3">
                01 · Garment Type
              </p>
              <div className="flex flex-wrap gap-2">
                {GARMENTS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGarment(g)}
                    className={`rounded-full border px-4 py-2 font-mono-label text-[9.5px] cursor-pointer transition-colors ${
                      garment === g
                        ? 'bg-[var(--panel)] border-[#E2B85A]/80 text-[#F3F0E7]'
                        : 'bg-white border-[#C9A043]/75 hover:border-[#E2B85A] text-[var(--ink-2)] hover:bg-[var(--paper)]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[var(--line-soft)]">
              <label className="block">
                <div className="flex justify-between font-mono-label text-[9.5px] text-[var(--ink-3)] mb-2">
                  <span>Bust ({unit})</span>
                  <span className="text-[var(--ink)] tabular-nums">{bust}</span>
                </div>
                <input
                  type="range"
                  min={unit === 'in' ? 30 : 76}
                  max={unit === 'in' ? 46 : 118}
                  value={bust}
                  onChange={(e) => setBust(Number(e.target.value))}
                  className="w-full accent-[var(--emerald)] cursor-pointer"
                />
              </label>

              <label className="block">
                <div className="flex justify-between font-mono-label text-[9.5px] text-[var(--ink-3)] mb-2">
                  <span>Waist ({unit})</span>
                  <span className="text-[var(--ink)] tabular-nums">{waist}</span>
                </div>
                <input
                  type="range"
                  min={unit === 'in' ? 23 : 58}
                  max={unit === 'in' ? 40 : 102}
                  value={waist}
                  onChange={(e) => setWaist(Number(e.target.value))}
                  className="w-full accent-[var(--emerald)] cursor-pointer"
                />
              </label>

              <label className="block">
                <div className="flex justify-between font-mono-label text-[9.5px] text-[var(--ink-3)] mb-2">
                  <span>Hip ({unit})</span>
                  <span className="text-[var(--ink)] tabular-nums">{hip}</span>
                </div>
                <input
                  type="range"
                  min={unit === 'in' ? 32 : 82}
                  max={unit === 'in' ? 49 : 124}
                  value={hip}
                  onChange={(e) => setHip(Number(e.target.value))}
                  className="w-full accent-[var(--emerald)] cursor-pointer"
                />
              </label>

              <label className="block">
                <div className="flex justify-between font-mono-label text-[9.5px] text-[var(--ink-3)] mb-2">
                  <span>Height (cm)</span>
                  <span className="text-[var(--ink)] tabular-nums">{heightCm} cm</span>
                </div>
                <input
                  type="range"
                  min={148}
                  max={184}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="w-full accent-[var(--emerald)] cursor-pointer"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-[var(--line-soft)]">
              <div className="flex justify-between font-mono-label text-[9.5px] text-[var(--ink-3)] mb-2">
                <span>Expected Heel Height</span>
                <span className="text-[var(--ink)] tabular-nums">{heelIn}" heels</span>
              </div>
              <input
                type="range"
                min={0}
                max={4.5}
                step={0.5}
                value={heelIn}
                onChange={(e) => setHeelIn(Number(e.target.value))}
                className="w-full accent-[var(--gold)] cursor-pointer"
              />
              <div className="mt-1 flex justify-between font-mono-label text-[8.5px] text-[var(--ink-3)]">
                <span>Flats / Juttis</span>
                <span>Bridal 4.5" heels</span>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-2 rounded-full border border-[#C9A043]/90 hover:border-[#E2B85A] bg-transparent hover:bg-[var(--panel)] hover:text-[#F3F0E7] px-5 py-2.5 font-mono-label text-[9.5px] text-[var(--ink)] cursor-pointer transition-colors"
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>{savedNotice ? 'Saved to this device' : 'Save my measurements'}</span>
              </button>
              <span className="text-[12px] text-[var(--ink-3)]">
                Stored privately in your browser for quick reordering.
              </span>
            </div>
          </div>

          {/* Right Live Recommendation Blueprint */}
          <div className="rounded-[24px] bg-[var(--panel)] text-[#F3F0E7] border border-white/10 p-6 sm:p-8 shadow-[0_24px_60px_rgba(16,32,31,0.22)]">
            <div className="flex items-center justify-between gap-2 pb-5 border-b border-white/10">
              <span className="inline-flex items-center gap-1.5 font-mono-label text-[9.5px] text-[#E2B85A]">
                <Sparkles className="w-3.5 h-3.5" />
                Your Atelier Recommendation
              </span>
              <Ruler className="w-4 h-4 text-[#E2B85A]/80" />
            </div>

            <div className="py-6 flex items-baseline gap-5">
              <span className="font-serif-display text-[78px] leading-none text-[#E2B85A]">
                {recommendation.size}
              </span>
              <div>
                <p className="font-mono-label text-[9.5px] text-[#F3F0E7]/60">
                  {garment} Block
                </p>
                <p className="text-[14px] text-[#F3F0E7]/90 mt-1 max-w-[26ch]">
                  {recommendation.fitNote}
                </p>
              </div>
            </div>

            <div className="space-y-3.5 py-5 border-y border-white/10 text-[13px]">
              <div>
                <p className="font-mono-label text-[8.5px] text-[#E2B85A] mb-1">
                  Recommended Length &amp; Drop
                </p>
                <p className="text-[#F3F0E7]/90">{recommendation.lengthAdvice}</p>
              </div>
              <div>
                <p className="font-mono-label text-[8.5px] text-[#E2B85A] mb-1">
                  Drape &amp; Tailoring Note
                </p>
                <p className="text-[#F3F0E7]/75 leading-relaxed">
                  {recommendation.drapeTip}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onBrowseShop}
              className="peacock-gold-btn mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-[13.5px] font-semibold cursor-pointer"
            >
              <span>Browse {garment.toLowerCase()} styles</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reference Size Chart Table */}
        <div className="mt-14 rounded-[24px] border border-[var(--line)] bg-white/55 overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--line-soft)] flex items-center justify-between flex-wrap gap-3">
            <h2 className="font-serif-display text-[28px] text-[var(--ink)]">
              Boutique Size Reference ({unit === 'in' ? 'Inches' : 'cm'})
            </h2>
            <p className="font-mono-label text-[9px] text-[var(--ink-3)]">
              Custom alterations complimentary at our Delhi NCR studio
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--paper)] border-b border-[var(--line-soft)] font-mono-label text-[9px] text-[var(--ink-3)]">
                  <th className="py-3.5 px-6">Size</th>
                  <th className="py-3.5 px-4">UK</th>
                  <th className="py-3.5 px-4">Bust</th>
                  <th className="py-3.5 px-4">Waist</th>
                  <th className="py-3.5 px-4">Hip</th>
                  <th className="py-3.5 px-6">Shoulder</th>
                </tr>
              </thead>
              <tbody className="text-[13.5px] tabular-nums">
                {chart.map((row) => {
                  const isMatch = row.size === recommendation.size;
                  return (
                    <tr
                      key={row.size}
                      className={`border-b border-[var(--line-soft)] last:border-b-0 ${
                        isMatch ? 'bg-[#0E7A5F]/12 font-semibold text-[var(--ink)]' : 'text-[var(--ink-2)]'
                      }`}
                    >
                      <td className="py-3.5 px-6">
                        {row.size}
                        {isMatch && (
                          <span className="ml-2 font-mono-label text-[8px] text-[#0E7A5F]">
                            Your match
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">{row.uk}</td>
                      <td className="py-3.5 px-4">{row.bust}</td>
                      <td className="py-3.5 px-4">{row.waist}</td>
                      <td className="py-3.5 px-4">{row.hip}</td>
                      <td className="py-3.5 px-6">{row.shoulder}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
};
