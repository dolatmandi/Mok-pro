import type { Transition, Variants } from 'motion/react';

/**
 * MOKPRO Centralized Motion Design System
 * --------------------------------------
 * Physics-based spring profiles, staggered sequence presets, morphing
 * layout configs, and restrained 3D tilt constants aligned with the
 * MOKPRO identity (fluid, musical, cinematic — never bouncy or flashy).
 */

export const MOK_SPRINGS = {
  /** Calm entrances, gentle slides, expandable panels, overlay glides */
  gentle: {
    type: 'spring' as const,
    stiffness: 120,
    damping: 20,
    mass: 1,
  },
  /** Buttons, interactive controls, nav pills, segmented tabs */
  responsive: {
    type: 'spring' as const,
    stiffness: 200,
    damping: 24,
    mass: 0.8,
  },
  /** Modal reveals, logo lockup, focal CTAs, quick morph feedback */
  expressive: {
    type: 'spring' as const,
    stiffness: 260,
    damping: 20,
    mass: 0.7,
  },
  /** Smooth return-to-rest for pointer-driven 3D tilt */
  tiltReset: {
    type: 'spring' as const,
    stiffness: 180,
    damping: 22,
    mass: 0.85,
  },
  /** Shared layoutId morph transitions (tabs, nav underline, active pill) */
  morph: {
    type: 'spring' as const,
    stiffness: 320,
    damping: 30,
    mass: 0.8,
  },
} satisfies Record<string, Transition>;

export const MOK_EASE = {
  /** Signature cinematic deceleration curve */
  out: [0.16, 1, 0.3, 1] as const,
  /** Balanced ease-in-out for opacity/color fades */
  inOut: [0.4, 0, 0.2, 1] as const,
  /** Subtle exit curve */
  exit: [0.4, 0, 1, 1] as const,
} as const;

export const MOK_DURATIONS = {
  instant: 0.14,
  fast: 0.22,
  base: 0.38,
  slow: 0.56,
  hero: 0.65,
} as const;

export const MOK_STAGGER = {
  containerDelay: 0.03,
  itemDelay: 0.075,
  tightDelay: 0.045,
  offsetPx: 18,
  subtleOffsetPx: 12,
  duration: 0.46,
} as const;

export const MOK_TILT_CONFIG = {
  maxRotateX: 5,
  maxRotateY: 5,
  perspective: 1000,
  maxDepthPx: 6,
  hoverLiftPx: -3,
} as const;

/** Viewport trigger config: animate once, never replay on ordinary scrolling */
export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.12 as const,
};

/** Coordinated stagger container */
export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: MOK_STAGGER.containerDelay,
      staggerChildren: MOK_STAGGER.itemDelay,
    },
  },
};

/** Tighter stagger for nav menus, dropdowns, search rows, and hero shortcuts */
export const tightStaggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.02,
      staggerChildren: MOK_STAGGER.tightDelay,
    },
  },
};

/** Standard staggered item fade-up */
export const fadeUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: MOK_STAGGER.offsetPx,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOK_STAGGER.duration,
      ease: MOK_EASE.out,
    },
  },
};

/** Subtle short-distance item entrance for lists, menus, and rows */
export const subtleFadeUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: MOK_STAGGER.subtleOffsetPx,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOK_DURATIONS.base,
      ease: MOK_EASE.out,
    },
  },
};

/** Hero sequence entrance (gentle vertical settle, no bounce) */
export const heroItemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      ...MOK_SPRINGS.gentle,
      opacity: { duration: MOK_DURATIONS.slow, ease: MOK_EASE.out },
    },
  },
};

/** Hero logo scale-in entrance */
export const heroLogoVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.92,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      ...MOK_SPRINGS.expressive,
      opacity: { duration: MOK_DURATIONS.base, ease: MOK_EASE.out },
    },
  },
};

/** Modal dimmed backdrop */
export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: MOK_DURATIONS.fast, ease: MOK_EASE.out },
  },
  exit: {
    opacity: 0,
    transition: { duration: MOK_DURATIONS.instant, ease: MOK_EASE.exit },
  },
};

/** Modal panel spring reveal */
export const modalPanelVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.955,
    y: 14,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      ...MOK_SPRINGS.expressive,
      opacity: { duration: MOK_DURATIONS.fast, ease: MOK_EASE.out },
    },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 10,
    transition: {
      duration: MOK_DURATIONS.instant,
      ease: MOK_EASE.exit,
    },
  },
};

/** Dropdown menu spring reveal */
export const dropdownVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.97,
    y: -6,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      ...MOK_SPRINGS.responsive,
      opacity: { duration: 0.16, ease: MOK_EASE.out },
    },
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: -4,
    transition: { duration: 0.12, ease: MOK_EASE.exit },
  },
};

/** Toast notification entrance/exit */
export const toastVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
    scale: 0.96,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...MOK_SPRINGS.expressive,
      opacity: { duration: 0.18, ease: MOK_EASE.out },
    },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.96,
    transition: { duration: 0.14, ease: MOK_EASE.exit },
  },
};

/** Shared page entrance transition (lightweight & fast) */
export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: MOK_EASE.out,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: {
      duration: 0.14,
      ease: MOK_EASE.exit,
    },
  },
};
