import { useState } from 'react';
import type { ExhibitItem } from '../types/exhibit';

interface ExhibitArtworkProps {
  item: ExhibitItem;
  className?: string;
}

const TONE_PALETTES: Record<
  ExhibitItem['accentTone'],
  { bg: string; surface: string; primary: string; secondary: string; ink: string }
> = {
  cobalt: {
    bg: '#EFF4FB',
    surface: '#DBE7F8',
    primary: '#1E3A8A',
    secondary: '#3B82F6',
    ink: '#1E293B',
  },
  emerald: {
    bg: '#ECF7F2',
    surface: '#D1EDE0',
    primary: '#065F46',
    secondary: '#10B981',
    ink: '#14332A',
  },
  amber: {
    bg: '#FDF6EA',
    surface: '#F9E7C8',
    primary: '#92400E',
    secondary: '#D97706',
    ink: '#3F230D',
  },
  slate: {
    bg: '#F3F2EE',
    surface: '#E4E2DC',
    primary: '#27272A',
    secondary: '#71717A',
    ink: '#18181B',
  },
};

export function ExhibitArtwork({ item, className = '' }: ExhibitArtworkProps) {
  const [imgError, setImgError] = useState(false);
  const palette = TONE_PALETTES[item.accentTone];

  if (item.imageSrc && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#F3EFE6] ${className}`}>
        <img
          src={item.imageSrc}
          alt={item.title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: palette.bg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 320 200"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="320" height="200" fill={palette.bg} />
        <circle cx="275" cy="35" r="56" fill={palette.surface} opacity="0.85" />
        <circle cx="48" cy="175" r="46" fill={palette.surface} opacity="0.65" />

        {item.artworkVariant === 'algebra' && (
          <g>
            <rect x="44" y="42" width="112" height="116" rx="12" fill="#FFFFFF" stroke={palette.primary} strokeWidth="1.5" />
            <rect x="168" y="64" width="108" height="72" rx="12" fill={palette.primary} />
            <text x="100" y="94" textAnchor="middle" fill={palette.primary} fontSize="24" fontWeight="800">2x + 5 = 17</text>
            <text x="100" y="126" textAnchor="middle" fill={palette.secondary} fontSize="15" fontWeight="700">x = 6</text>
            <polygon points="222,78 242,116 202,116" fill="#FFFFFF" opacity="0.9" />
          </g>
        )}

        {item.artworkVariant === 'integers' && (
          <g>
            <line x1="32" y1="104" x2="288" y2="104" stroke={palette.primary} strokeWidth="2.5" strokeLinecap="round" />
            {[-4, -2, 0, 2, 4].map((val, idx) => {
              const cx = 64 + idx * 48;
              return (
                <g key={val}>
                  <line x1={cx} y1="96" x2={cx} y2="112" stroke={palette.primary} strokeWidth="2" />
                  <circle cx={cx} cy="104" r={val === 0 ? 7 : 5} fill={val === 0 ? palette.secondary : '#FFFFFF'} stroke={palette.primary} strokeWidth="2" />
                  <text x={cx} y="132" textAnchor="middle" fill={palette.ink} fontSize="13" fontWeight="700">{val}</text>
                </g>
              );
            })}
            <path d="M112 94 C135 58, 185 58, 208 94" stroke={palette.secondary} strokeWidth="2.5" strokeDasharray="4 4" fill="none" />
          </g>
        )}

        {item.artworkVariant === 'geometry' && (
          <g>
            <polygon points="160,34 238,154 82,154" fill="#FFFFFF" stroke={palette.primary} strokeWidth="2" />
            <circle cx="160" cy="112" r="34" fill={palette.surface} stroke={palette.secondary} strokeWidth="2" />
            <rect x="145" y="97" width="30" height="30" rx="4" fill={palette.primary} opacity="0.88" />
          </g>
        )}

        {item.artworkVariant === 'sound' && (
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((bar) => {
              const heights = [36, 72, 108, 60, 124, 84, 52, 96, 44];
              const h = heights[bar] ?? 50;
              return (
                <rect
                  key={bar}
                  x={64 + bar * 22}
                  y={100 - h / 2}
                  width="12"
                  height={h}
                  rx="6"
                  fill={bar % 2 === 0 ? palette.primary : palette.secondary}
                />
              );
            })}
          </g>
        )}

        {item.artworkVariant === 'cell' && (
          <g>
            <ellipse cx="160" cy="100" rx="88" ry="62" fill="#FFFFFF" stroke={palette.primary} strokeWidth="2.5" />
            <ellipse cx="160" cy="100" rx="76" ry="50" fill={palette.surface} opacity="0.55" />
            <circle cx="148" cy="96" r="24" fill={palette.primary} />
            <circle cx="144" cy="92" r="9" fill="#FFFFFF" opacity="0.35" />
            <ellipse cx="204" cy="84" rx="18" ry="9" transform="rotate(-22 204 84)" fill={palette.secondary} />
            <ellipse cx="192" cy="126" rx="16" ry="8" transform="rotate(18 192 126)" fill={palette.secondary} />
          </g>
        )}

        {item.artworkVariant === 'physics' && (
          <g>
            <circle cx="160" cy="100" r="54" fill="none" stroke={palette.primary} strokeWidth="1.5" strokeDasharray="5 4" />
            <ellipse cx="160" cy="100" rx="82" ry="30" transform="rotate(-24 160 100)" stroke={palette.secondary} strokeWidth="2" />
            <ellipse cx="160" cy="100" rx="82" ry="30" transform="rotate(24 160 100)" stroke={palette.primary} strokeWidth="2" />
            <circle cx="160" cy="100" r="14" fill={palette.primary} />
          </g>
        )}

        {item.artworkVariant === 'portal' && (
          <g>
            <rect x="46" y="34" width="228" height="132" rx="10" fill="#FFFFFF" stroke={palette.primary} strokeWidth="1.5" />
            <rect x="46" y="34" width="228" height="24" rx="10" fill={palette.primary} />
            <rect x="64" y="72" width="58" height="76" rx="6" fill={palette.surface} />
            <rect x="132" y="72" width="124" height="28" rx="6" fill={palette.surface} />
            <rect x="132" y="110" width="124" height="38" rx="6" fill={palette.bg} stroke={palette.secondary} strokeWidth="1.2" />
          </g>
        )}

        {(item.artworkVariant === 'english' ||
          item.artworkVariant === 'motion' ||
          item.artworkVariant === 'video-edit') && (
          <g>
            <rect x="48" y="40" width="224" height="120" rx="12" fill="#FFFFFF" stroke={palette.primary} strokeWidth="1.5" />
            <circle cx="160" cy="100" r="28" fill={palette.primary} />
            <polygon points="153,87 176,100 153,113" fill="#FFFFFF" />
            <rect x="72" y="142" width="176" height="6" rx="3" fill={palette.surface} />
            <rect x="72" y="142" width="84" height="6" rx="3" fill={palette.secondary} />
          </g>
        )}

        {(item.artworkVariant === 'poster-green' || item.artworkVariant === 'poster-ai') && (
          <g>
            <rect x="96" y="24" width="128" height="152" rx="8" fill="#FFFFFF" stroke={palette.primary} strokeWidth="1.5" />
            <rect x="110" y="38" width="100" height="72" rx="6" fill={palette.surface} />
            <path d="M110 96 L142 66 L168 88 L186 74 L210 100 L210 110 L110 110 Z" fill={palette.primary} opacity="0.82" />
            <rect x="110" y="124" width="100" height="8" rx="4" fill={palette.primary} />
            <rect x="128" y="140" width="64" height="6" rx="3" fill={palette.secondary} />
          </g>
        )}
      </svg>
    </div>
  );
}
