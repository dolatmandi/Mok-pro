import React from 'react';

export const OFFICIAL_MOKPRO_LOGO_URL =
  '/assets/aistudio/Picsart_26-12-14_21-08-56-136_6939cd85.png';

export const OFFICIAL_MOKPRO_HERO_URL =
  '/assets/aistudio/file_00000000a8ec92129dc95672bb514c0b_5e791153.png';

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
        className={`inline-flex items-center justify-center rounded-lg bg-[#0B1230] border border-[#BCA4FF]/30 text-[#BCA4FF] font-extrabold text-xs shrink-0 select-none ${className}`}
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

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#05091B] via-[#13103A] to-[#231457] text-[#E2E0F5] p-6 text-center ${className}`}
      >
        <MokBrandMark size={40} className="mb-3 opacity-90" />
        <span className="text-xs tracking-wide text-[#BCA4FF]/90">
          {fallbackTitle || alt || 'MOKPRO'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={objectPosition ? { objectPosition } : undefined}
      className={className}
    />
  );
}
