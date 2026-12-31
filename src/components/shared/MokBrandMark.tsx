import React from 'react';

export const OFFICIAL_MOKPRO_LOGO_URL = '/assets/brand/mokpro-logo-512.webp';
export const OFFICIAL_MOKPRO_LOGO_HEADER_URL = '/assets/brand/mokpro-logo-256.webp';
export const OFFICIAL_MOKPRO_LOGO_MASTER_URL = '/assets/aistudio/1798712264395_df04d8c1.jpg';
export const OFFICIAL_MOKPRO_OG_URL = '/assets/brand/mokpro-og.jpg';

export const LEGACY_MOKPRO_HERO_URL =
  '/assets/aistudio/file_00000000a8ec92129dc95672bb514c0b_5e791153.png';

export const OFFICIAL_MOKPRO_HERO_URL =
  '/assets/aistudio/mokpro_hero_taq_bostan_enhanced.png';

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
  compact?: boolean;
}

/**
 * Renders the exact official MOKPRO circular brand logo without distorting,
 * cropping, recoloring, or recreating the artwork. Adapts gracefully on both
 * light ivory and deep navy backgrounds via subtle contrast-safe framing.
 */
export function MokBrandMark({
  logoUrl,
  size = 44,
  className = '',
  alt = 'لوگوی رسمی MOKPRO',
  compact = false,
}: BrandMarkProps) {
  const [failed, setFailed] = React.useState(false);
  const defaultSrc = compact ? OFFICIAL_MOKPRO_LOGO_HEADER_URL : OFFICIAL_MOKPRO_LOGO_URL;
  const isLegacyLogo = logoUrl && logoUrl.includes('Picsart_26-12-14');
  const src = logoUrl && !isLegacyLogo ? logoUrl : defaultSrc;

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <img
        src={OFFICIAL_MOKPRO_LOGO_MASTER_URL}
        alt={alt}
        style={{ width: size, height: size }}
        className={`rounded-full object-contain shrink-0 select-none ${className}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 select-none rounded-full ${className}`}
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
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0F2042] via-[#152B52] to-[#0B1530] text-[#F8F5EC] p-6 text-center ${className}`}
      >
        <MokBrandMark size={44} className="mb-3 opacity-95" compact />
        <span className="text-xs text-[#E5C158]">{fallbackTitle || alt || 'MOKPRO'}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={
        objectPosition
          ? { objectPosition }
          : isHeritage
            ? { objectPosition: 'center 22%' }
            : undefined
      }
      className={`${className}${isHeritage ? ' mok-heritage-photo' : ''}`}
    />
  );
}
