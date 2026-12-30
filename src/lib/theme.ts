import type { CSSProperties } from 'react';
import type { Locale, ThemeConfig } from '../types/cms';

export function buildThemeVars(theme: ThemeConfig, locale: Locale): Record<string, string> {
  const btnRadius =
    theme.layout.buttonShape === 'sharp'
      ? '2px'
      : theme.layout.buttonShape === 'soft'
        ? '14px'
        : `${Math.max(4, theme.layout.radiusSm)}px`;

  const isDark = theme.mode === 'dark';

  const cardShadow =
    theme.layout.shadowMode === 'none'
      ? 'none'
      : theme.layout.shadowMode === 'elevated'
        ? isDark
          ? '0 14px 36px rgba(0, 0, 0, 0.38), 0 2px 8px rgba(0, 0, 0, 0.24)'
          : '0 12px 32px rgba(11, 23, 42, 0.09), 0 2px 6px rgba(11, 23, 42, 0.04)'
        : isDark
          ? '0 1px 2px rgba(0, 0, 0, 0.24), 0 8px 24px rgba(0, 0, 0, 0.22)'
          : '0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.04)';

  const activeFont =
    locale === 'fa'
      ? `"${theme.typography.fontFa}", "${theme.typography.fontEn}", system-ui, sans-serif`
      : `"${theme.typography.fontEn}", "${theme.typography.fontFa}", system-ui, sans-serif`;

  return {
    '--mok-primary': theme.colors.primary,
    '--mok-secondary': theme.colors.secondary,
    '--mok-accent': theme.colors.accent,
    '--mok-accent-hover': theme.colors.buttonHover || theme.colors.accent,
    '--mok-accent-soft': isDark ? 'rgba(113, 56, 245, 0.22)' : 'rgba(113, 56, 245, 0.12)',
    '--mok-bg': theme.colors.background,
    '--mok-surface': theme.colors.surface,
    '--mok-surface-subtle': isDark ? 'rgba(188, 164, 255, 0.08)' : 'rgba(15, 23, 42, 0.035)',
    '--mok-surface-raised': theme.colors.cardBg,
    '--mok-surface-overlay': isDark ? 'rgba(5, 9, 27, 0.95)' : 'rgba(255, 255, 255, 0.96)',
    '--mok-card-bg': theme.colors.cardBg,
    '--mok-text': theme.colors.text,
    '--mok-muted': theme.colors.mutedText,
    '--mok-border': theme.colors.border,
    '--mok-border-strong': isDark ? 'rgba(188, 164, 255, 0.34)' : 'rgba(15, 23, 42, 0.2)',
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
    '--mok-leading-body': locale === 'fa' ? '1.84' : '1.7',
    '--mok-leading-heading': locale === 'fa' ? '1.38' : '1.22',
    '--mok-radius-sm': `${theme.layout.radiusSm}px`,
    '--mok-radius-md': `${theme.layout.radiusMd}px`,
    '--mok-radius-lg': `${theme.layout.radiusLg}px`,
    '--mok-btn-radius': btnRadius,
    '--mok-section-space': `${theme.layout.sectionSpacing}px`,
    '--mok-card-shadow': cardShadow,
  };
}

export function applyDocumentTheme(theme: ThemeConfig, locale: Locale) {
  const root = document.documentElement;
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
