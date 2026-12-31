import type { CSSProperties } from 'react';
import type { Locale, ThemeConfig } from '../types/cms';

export function buildThemeVars(theme: ThemeConfig, locale: Locale): Record<string, string> {
  const btnRadius =
    theme.layout.buttonShape === 'sharp'
      ? '4px'
      : theme.layout.buttonShape === 'soft'
        ? '12px'
        : '8px';

  const isDark = theme.mode === 'dark';

  const cardShadow =
    theme.layout.shadowMode === 'none'
      ? 'none'
      : isDark
        ? '0 1px 2px rgba(2, 4, 16, 0.12)'
        : theme.layout.shadowMode === 'elevated'
          ? '0 8px 20px rgba(15, 23, 42, 0.1), 0 2px 6px rgba(15, 23, 42, 0.05)'
          : '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)';

  const activeFont =
    locale === 'fa'
      ? `"${theme.typography.fontFa}", "${theme.typography.fontEn}", system-ui, sans-serif`
      : `"${theme.typography.fontEn}", "${theme.typography.fontFa}", system-ui, sans-serif`;

  return {
    '--mok-primary': theme.colors.primary,
    '--mok-secondary': theme.colors.secondary,
    '--mok-accent': theme.colors.accent,
    '--mok-accent-hover': theme.colors.buttonHover || theme.colors.accent,
    '--mok-accent-soft': isDark ? 'rgba(212, 175, 55, 0.18)' : 'rgba(212, 175, 55, 0.14)',
    '--mok-bg': theme.colors.background,
    '--mok-surface': theme.colors.surface,
    '--mok-surface-subtle': isDark ? 'rgba(212, 175, 55, 0.08)' : '#f7f5ef',
    '--mok-surface-raised': theme.colors.cardBg,
    '--mok-surface-overlay': isDark ? '#162250' : '#ffffff',
    '--mok-card-bg': theme.colors.cardBg,
    '--mok-text': theme.colors.text,
    '--mok-muted': isDark ? '#b8b8d6' : (theme.colors.mutedText || '#4b5563'),
    '--mok-border': theme.colors.border,
    '--mok-border-strong': isDark ? 'rgba(229, 193, 88, 0.36)' : 'rgba(15, 32, 66, 0.22)',
    '--mok-btn-bg': theme.colors.buttonBg,
    '--mok-btn-text': theme.colors.buttonText,
    '--mok-btn-hover': theme.colors.buttonHover,
    '--mok-nav-bg': theme.colors.navBg,
    '--mok-nav-text': theme.colors.navText,
    '--mok-footer-bg': theme.colors.footerBg,
    '--mok-footer-text': theme.colors.footerText,
    '--mok-grad-start': theme.colors.gradientStart,
    '--mok-grad-end': theme.colors.gradientEnd,
    '--mok-font-fa': `"${theme.typography.fontFa}", system-ui, sans-serif`,
    '--mok-font-en': `"${theme.typography.fontEn}", system-ui, sans-serif`,
    '--mok-font-active': activeFont,
    '--mok-base-size': `${theme.typography.baseSize}px`,
    '--mok-heading-scale': String(theme.typography.headingScale),
    '--leading-body': locale === 'fa' ? '1.75' : '1.6',
    '--leading-heading': locale === 'fa' ? '1.35' : '1.22',
    '--mok-radius-sm': '8px',
    '--mok-radius-md': '8px',
    '--mok-radius-lg': '12px',
    '--mok-btn-radius': btnRadius,
    '--mok-card-shadow': cardShadow,
  };
}

let themeTransitionTimer: number | undefined;

export function applyDocumentTheme(theme: ThemeConfig, locale: Locale) {
  const root = document.documentElement;
  const previousMode = root.classList.contains('dark') ? 'dark' : 'light';
  const modeChanged = previousMode !== theme.mode;

  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (modeChanged && !prefersReduced) {
    root.classList.add('mok-theme-transitioning');
    if (themeTransitionTimer) window.clearTimeout(themeTransitionTimer);
    themeTransitionTimer = window.setTimeout(() => {
      root.classList.remove('mok-theme-transitioning');
    }, 280);
  }

  const vars = buildThemeVars(theme, locale);
  for (const [key, val] of Object.entries(vars)) {
    root.style.setProperty(key, val);
  }
  root.lang = locale;
  root.dir = locale === 'fa' ? 'rtl' : 'ltr';
  if (theme.mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function themeStyleObject(theme: ThemeConfig, locale: Locale): CSSProperties {
  return buildThemeVars(theme, locale) as unknown as CSSProperties;
}
