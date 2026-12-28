import React from 'react';

interface PeacockMarkProps {
  className?: string;
  stemColor?: string;
}

/**
 * Custom Yashika Boutique peacock eye-spot crest mark:
 * three nested ellipses — bronze (#B8862A), emerald (#0E7A5F), cobalt (#1F55A8)
 * resting on a short ink stem.
 */
export const PeacockMark: React.FC<PeacockMarkProps> = ({
  className = 'w-6 h-7',
  stemColor = '#10201F',
}) => (
  <svg
    viewBox="0 0 28 34"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Short ink stem */}
    <path
      d="M14 23.5L14 32.5"
      stroke={stemColor}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M11.5 29.5L14 26.5L16.5 29.5"
      stroke={stemColor}
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.7"
    />
    {/* Nested bronze ellipse */}
    <ellipse cx="14" cy="12.5" rx="10.5" ry="11.2" fill="#B8862A" />
    {/* Nested emerald ellipse */}
    <ellipse cx="14" cy="13.2" rx="7.2" ry="7.8" fill="#0E7A5F" />
    {/* Nested cobalt ellipse */}
    <ellipse cx="14" cy="14" rx="4" ry="4.4" fill="#1F55A8" />
    {/* Subtle specular glint */}
    <ellipse cx="12.6" cy="12.5" rx="1" ry="1.2" fill="#F3F0E7" opacity="0.55" />
  </svg>
);
