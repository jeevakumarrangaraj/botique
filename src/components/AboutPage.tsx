import React, { useState } from 'react';
import { CheckCircle2, MapPin } from 'lucide-react';
import { IMAGES } from '../data/products';
import { AppointmentRequest } from '../types/store';

interface AboutPageProps {
  onBookAppointment: (req: AppointmentRequest) => void;
  appointments: AppointmentRequest[];
}

export const AboutPage: React.FC<AboutPageProps> = ({
  onBookAppointment,
  appointments,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [consultationType, setConsultationType] = useState<
    AppointmentRequest['consultationType']
  >('Flagship Atelier');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || !preferredDate) {
      setError('Please enter your name, a valid email, and preferred date.');
      return;
    }
    setError(null);
    onBookAppointment({
      id: `APT-${100 + appointments.length + 1}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      preferredDate,
      consultationType,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    });
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setPreferredDate('');
    setNotes('');
  };

  return (
    <main className="min-h-screen bg-[var(--paper)] py-12 sm:py-16 px-4 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1200px]">
        <div className="pb-12 border-b border-[var(--line)]">
          <p className="font-mono-label text-[10px] text-[var(--ink-3)] mb-3">
            <span className="text-[var(--gold)]">Atelier</span> · Yashika Boutique
          </p>
          <h1
            className="font-serif-display font-normal text-[var(--ink)] leading-[0.94] max-w-[16ch]"
            style={{ fontSize: 'clamp(42px, 5.2vw, 72px)' }}
          >
            Built slowly, like a real korvai border.
          </h1>
        </div>

        {/* Hero Loom Photo */}
        <div className="mt-10 overflow-hidden rounded-[26px] border border-[var(--line-soft)] aspect-[16/9] bg-[#E8E5DC]">
          <img
            src={IMAGES.atelierLoom}
            alt="Master weaver hands guiding royal cobalt silk and antique gold zari on a wooden loom"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Story & Consultation Split */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 items-start">
          <div>
            <h2 className="font-serif-display text-[36px] leading-[1.04] text-[var(--ink)]">
              Direct loom partnerships across three weaving towns
            </h2>
            <p className="mt-5 text-[15px] leading-[1.72] text-[var(--ink-2)]">
              Founded in Delhi NCR, Yashika Boutique works directly with
              thirty-two weaving families in Kanchipuram, Varanasi, and
              Chanderi. Every saree carries the weaver’s time on the loom,
              certified mulberry silk, and tested antique zari — offered in
              deliberately small seasonal releases rather than overcrowded
              inventories.
            </p>
            <p className="mt-4 text-[15px] leading-[1.72] text-[var(--ink-2)]">
              Like the peacock that settles before unfolding its train, we
              believe luxury clothing should feel calm, enduring, and
              unmistakably yours from the first drape.
            </p>

            <div className="mt-8 rounded-[20px] border border-[var(--line)] bg-white/50 p-6">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[var(--gold)] mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-serif-display text-[24px] text-[var(--ink)]">
                    Delhi NCR Flagship Salon
                  </h3>
                  <p className="mt-1 text-[14px] text-[var(--ink-2)]">
                    18 Heritage Courtyard, Mehrauli, New Delhi 110030
                  </p>
                  <p className="mt-1 font-mono-label text-[9.5px] text-[var(--ink-3)]">
                    Tue – Sun · 11:00 AM to 7:30 PM · 28.61° N
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Private Bridal Consultation Form */}
          <div className="rounded-[24px] bg-[var(--panel)] text-[#F3F0E7] p-7 sm:p-9">
            <p className="font-mono-label text-[9.5px] text-[#E2B85A] mb-2">
              Private Styling
            </p>
            <h2 className="font-serif-display text-[32px] leading-tight">
              Book a bridal or trousseau appointment
            </h2>
            <p className="mt-2 text-[13.5px] text-[#F3F0E7]/70">
              Reserve a quiet 60-minute viewing at our Mehrauli atelier or over
              a live natural-light video call.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-[18px] bg-white/8 border border-white/15 p-6 text-center">
                <CheckCircle2 className="mx-auto w-7 h-7 text-[#E2B85A] mb-2" />
                <p className="font-serif-display text-[26px]">
                  Appointment requested
                </p>
                <p className="mt-1.5 text-[13px] text-[#F3F0E7]/75">
                  Our stylist will confirm your time slot within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 font-mono-label text-[9.5px] text-[#E2B85A] underline underline-offset-4 cursor-pointer"
                >
                  Book another session
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="apt-name"
                    className="block font-mono-label text-[9px] text-[#F3F0E7]/65 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="apt-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Meera Krishnan"
                    className="w-full rounded-[12px] bg-white/10 border border-white/15 px-4 py-2.5 text-[13.5px] text-[#F3F0E7] placeholder:text-white/40 focus:outline-none focus:border-[#E2B85A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="apt-email"
                      className="block font-mono-label text-[9px] text-[#F3F0E7]/65 mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="apt-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="meera@example.com"
                      className="w-full rounded-[12px] bg-white/10 border border-white/15 px-4 py-2.5 text-[13.5px] text-[#F3F0E7] placeholder:text-white/40 focus:outline-none focus:border-[#E2B85A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apt-phone"
                      className="block font-mono-label text-[9px] text-[#F3F0E7]/65 mb-1.5"
                    >
                      Phone (Optional)
                    </label>
                    <input
                      id="apt-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98100..."
                      className="w-full rounded-[12px] bg-white/10 border border-white/15 px-4 py-2.5 text-[13.5px] text-[#F3F0E7] placeholder:text-white/40 focus:outline-none focus:border-[#E2B85A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="apt-date"
                      className="block font-mono-label text-[9px] text-[#F3F0E7]/65 mb-1.5"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="apt-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full rounded-[12px] bg-white/10 border border-white/15 px-4 py-2.5 text-[13.5px] text-[#F3F0E7] focus:outline-none focus:border-[#E2B85A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apt-type"
                      className="block font-mono-label text-[9px] text-[#F3F0E7]/65 mb-1.5"
                    >
                      Format
                    </label>
                    <select
                      id="apt-type"
                      value={consultationType}
                      onChange={(e) =>
                        setConsultationType(
                          e.target.value as AppointmentRequest['consultationType']
                        )
                      }
                      className="w-full rounded-[12px] bg-[#172A28] border border-white/15 px-4 py-2.5 text-[13.5px] text-[#F3F0E7] focus:outline-none focus:border-[#E2B85A]"
                    >
                      <option value="Flagship Atelier">Flagship Atelier</option>
                      <option value="Video Styling">Video Styling</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="apt-notes"
                    className="block font-mono-label text-[9px] text-[#F3F0E7]/65 mb-1.5"
                  >
                    Occasion / Preferred Weaves
                  </label>
                  <textarea
                    id="apt-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Bridal muhurtham Kanjeevaram in cobalt or vermilion..."
                    className="w-full rounded-[12px] bg-white/10 border border-white/15 px-4 py-2.5 text-[13.5px] text-[#F3F0E7] placeholder:text-white/40 focus:outline-none focus:border-[#E2B85A]"
                  />
                </div>

                {error && (
                  <p className="text-[12.5px] text-[#F3A683]">{error}</p>
                )}

                <button
                  type="submit"
                  className="peacock-gold-btn w-full rounded-full py-3.5 px-6 text-[13px] font-semibold cursor-pointer"
                >
                  Request appointment
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
