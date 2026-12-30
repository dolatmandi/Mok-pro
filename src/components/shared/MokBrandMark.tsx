import React from 'react';

export const OFFICIAL_MOKPRO_LOGO_URL =
  '/assets/aistudio/Picsart_26-12-14_21-08-56-136_6939cd85.png';

export const LEGACY_MOKPRO_HERO_URL =
  '/assets/aistudio/file_00000000a8ec92129dc95672bb514c0b_5e791153.png';

export const OFFICIAL_MOKPRO_HERO_URL =
  '/assets/aistudio/mokpro_hero_taq_bostan_enhanced.png';

/**
 * Resolves the legacy dark-graded default hero artwork to the enhanced Taq Bostan
 * edition so stone reliefs, arches, and inscriptions remain crisp across snapshots.
 * Custom admin-uploaded images are never modified.
 */
export function resolveHeritageImageUrl(url?: string): string | undefined {
  if (!url) return url;
  const base = url.split('?')[0];
  if (base === LEGACY_MOKPRO_HERO_URL) {
    return OFFICIAL_MOKPRO_HERO_URL;
  }
  return url;
}

export function isHeritageHeroImage(url?: string): boolean {
  if (!url) return false;
  const base = url.split('?')[0];
  return base === OFFICIAL_MOKPRO_HERO_URL || base === LEGACY_MOKPRO_HERO_URL;
}

interface BrandMarkProps {
  logoUrl?: string;
  size?: number;
  className?: string;
  alt?: string;
}

/**
 * Renders the official MOKPRO brand mark strictly preserving its original
 * proportions, frame, and visual identity (never stretched, cropped, or redrawn).
 */
export function MokBrandMark({
  logoUrl,
  size = 34,
  className = '',
  alt = 'MOKPRO',
}: BrandMarkProps) {
  const [failed, setFailed] = React.useState(false);
  const src = logoUrl || OFFICIAL_MOKPRO_LOGO_URL;

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <span
        style={{ width: size, height: size }}
        className={`inline-flex items-center justify-center rounded-lg bg-[#0B1230] border border-[#C4B0FF]/30 text-[#C4B0FF] font-bold text-xs shrink-0 select-none ${className}`}
        aria-label={alt}
      >
        MP
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 select-none ${className}`}
    />
  );
}

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  objectPosition,
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = React.useState(false);
  const resolvedSrc = resolveHeritageImageUrl(src);
  const isHeritage = isHeritageHeroImage(resolvedSrc);

  React.useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#05091B] via-[#13103A] to-[#231457] text-[#E2E0F5] p-6 text-center ${className}`}
      >
        <MokBrandMark size={40} className="mb-3 opacity-90" />
        <span className="text-xs text-[#C4B0FF]">
          {fallbackTitle || alt || 'MOKPRO'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={objectPosition ? { objectPosition } : isHeritage ? { objectPosition: 'center 22%' } : undefined}
      className={`${className}${isHeritage ? ' mok-heritage-photo' : ''}`}
    />
  );
}
