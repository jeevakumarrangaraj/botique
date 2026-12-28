/**
 * Instant tactile arrival pulse on the header Shopping Bag button.
 * Pure CSS class toggle — zero layout thrashing or lagging DOM particles.
 */
export function pulseBagPill(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const bagBtn = document.querySelector<HTMLElement>(
    'button[aria-label*="Open shopping bag"]'
  );
  if (!bagBtn) return;

  bagBtn.classList.remove('bag-arrival-bump');
  void bagBtn.offsetWidth;
  bagBtn.classList.add('bag-arrival-bump');
  window.setTimeout(() => bagBtn.classList.remove('bag-arrival-bump'), 520);
}
