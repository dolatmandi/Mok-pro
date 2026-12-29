import React from 'react';

interface BrandMarkProps {
  logoUrl?: string;
  size?: number;
  className?: string;
}

export function MokBrandMark({ logoUrl, size = 28, className = '' }: BrandMarkProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="MOK"
        referrerPolicy="no-referrer"
        style={{ width: size, height: size }}
        className={`object-contain shrink-0 rounded ${className}`}
      />
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect width="36" height="36" rx="8" fill="var(--mok-primary)" />
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="7"
        stroke="var(--mok-accent)"
        strokeOpacity="0.45"
        strokeWidth="1.25"
      />
      <path
        d="M9 24.5V11.5L18 19.5L27 11.5V24.5"
        stroke="var(--mok-accent)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="11.5" r="1.8" fill="var(--mok-accent)" />
    </svg>
  );
}

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B172A] via-[#152642] to-[#1E3354] text-slate-200 p-6 text-center ${className}`}
      >
        <MokBrandMark size={36} className="mb-3 opacity-90" />
        <span className="text-xs tracking-wide opacity-80">{fallbackTitle || alt || 'MOK'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
