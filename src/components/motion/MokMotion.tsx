import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type Variants,
} from 'motion/react';
import {
  MOK_EASE,
  MOK_SPRINGS,
  MOK_TILT_CONFIG,
  VIEWPORT_ONCE,
  fadeUpVariants,
  modalBackdropVariants,
  modalPanelVariants,
  staggerContainerVariants,
  subtleFadeUpVariants,
  tightStaggerVariants,
} from '../../lib/motion';

function cx(...classes: Array<string | undefined | false | null>) {
  return classes.filter(Boolean).join(' ');
}

/**
 * Root motion accessibility wrapper.
 * Automatically disables transform/layout motion when the user prefers reduced motion.
 */
export function MokMotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/**
 * Detects whether the active input device supports precise hover pointers.
 * Disables pointer-based 3D tilt on touch phones and tablets.
 */
export function useCanHoverPointer(): boolean {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', update);
      return () => mq.removeEventListener('change', update);
    }
    return undefined;
  }, []);

  return canHover;
}

/**
 * Spring-powered interactive button/link wrapper with subtle compression on press
 * and gentle hover elevation. Respects disabled state and reduced motion.
 */
type SpringButtonProps = {
  disabled?: boolean;
  lift?: number;
  pressScale?: number;
  className?: string;
  children: React.ReactNode;
} & Omit<HTMLMotionProps<'button'>, 'children' | 'disabled'>;

export const SpringButton = React.forwardRef<HTMLButtonElement, SpringButtonProps>(
  function SpringButton(
    { disabled = false, lift = -1, pressScale = 0.97, className, children, type = 'button', ...rest },
    ref
  ) {
    const prefersReduced = useReducedMotion();
    const interactive = !disabled && !prefersReduced;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled}
        whileHover={interactive ? { y: lift } : undefined}
        whileTap={interactive ? { scale: pressScale, y: 0 } : undefined}
        transition={MOK_SPRINGS.responsive}
        className={className}
        {...rest}
      >
        {children}
      </motion.button>
    );
  }
);

type SpringLinkProps = {
  lift?: number;
  pressScale?: number;
  className?: string;
  children: React.ReactNode;
} & Omit<HTMLMotionProps<'a'>, 'children'>;

export function SpringLink({
  lift = -1,
  pressScale = 0.97,
  className,
  children,
  ...rest
}: SpringLinkProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.a
      whileHover={!prefersReduced ? { y: lift } : undefined}
      whileTap={!prefersReduced ? { scale: pressScale, y: 0 } : undefined}
      transition={MOK_SPRINGS.responsive}
      className={className}
      {...rest}
    >
      {children}
    </motion.a>
  );
}

/**
 * Viewport-triggered staggered group container.
 * Uses `once: true` so elements settle cleanly and never replay while scrolling.
 */
export function StaggerGroup({
  children,
  className,
  tight = false,
  immediate = false,
  delay = 0,
  as = 'div',
  variants,
}: {
  children: React.ReactNode;
  className?: string;
  tight?: boolean;
  immediate?: boolean;
  delay?: number;
  as?: 'div' | 'ul' | 'nav' | 'section';
  variants?: Variants;
}) {
  const baseVariants: Variants = variants || (tight ? tightStaggerVariants : staggerContainerVariants);
  const resolvedVariants: Variants =
    delay > 0
      ? {
          hidden: baseVariants.hidden ?? {},
          visible: {
            ...(typeof baseVariants.visible === 'object' ? baseVariants.visible : {}),
            transition: {
              delayChildren: delay,
              staggerChildren: tight ? 0.045 : 0.075,
            },
          },
        }
      : baseVariants;

  const MotionTag = motion[as];

  if (immediate) {
    return (
      <MotionTag
        className={className}
        initial="hidden"
        animate="visible"
        variants={resolvedVariants}
      >
        {children}
      </MotionTag>
    );
  }

  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={resolvedVariants}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Individual staggered item paired with StaggerGroup.
 */
export function StaggerItem({
  children,
  className,
  subtle = false,
  as = 'div',
  variants,
}: {
  children: React.ReactNode;
  className?: string;
  subtle?: boolean;
  as?: 'div' | 'li' | 'article';
  variants?: Variants;
}) {
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      variants={variants || (subtle ? subtleFadeUpVariants : fadeUpVariants)}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Restrained 3D pointer tilt card for featured homepage cards, media cards,
 * and dashboard highlight widgets.
 *
 * - Zero React re-renders during pointer movement (pure MotionValues + springs)
 * - Strictly capped at ±5° rotation with 1000px perspective
 * - Disabled on touch devices (graceful non-3D spring hover/tap fallback)
 * - Disabled under prefers-reduced-motion
 */
export function TiltCard({
  children,
  className,
  maxRotateX = MOK_TILT_CONFIG.maxRotateX,
  maxRotateY = MOK_TILT_CONFIG.maxRotateY,
  hoverLift = MOK_TILT_CONFIG.hoverLiftPx,
  perspective = MOK_TILT_CONFIG.perspective,
  disabled = false,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  maxRotateX?: number;
  maxRotateY?: number;
  hoverLift?: number;
  perspective?: number;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canHover = useCanHoverPointer();
  const prefersReduced = useReducedMotion();
  const enableTilt = canHover && !prefersReduced && !disabled;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, MOK_SPRINGS.tiltReset);
  const smoothY = useSpring(mouseY, MOK_SPRINGS.tiltReset);

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-maxRotateY, maxRotateY]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [maxRotateX, -maxRotateX]);
  const innerX = useTransform(smoothX, [-0.5, 0.5], [-MOK_TILT_CONFIG.maxDepthPx, MOK_TILT_CONFIG.maxDepthPx]);
  const innerY = useTransform(smoothY, [-0.5, 0.5], [-MOK_TILT_CONFIG.maxDepthPx, MOK_TILT_CONFIG.maxDepthPx]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(Math.max(-0.5, Math.min(0.5, x)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, y)));
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={containerRef}
      data-motion-tilt="true"
      onPointerMove={enableTilt ? handlePointerMove : undefined}
      onPointerLeave={enableTilt ? handlePointerLeave : undefined}
      onClick={onClick}
      className={cx('relative', className)}
      style={enableTilt ? { perspective: `${perspective}px` } : undefined}
    >
      <motion.div
        style={
          enableTilt
            ? {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
            : undefined
        }
        whileHover={
          !prefersReduced && !disabled
            ? { y: hoverLift }
            : undefined
        }
        whileTap={!prefersReduced && !disabled ? { scale: 0.99 } : undefined}
        transition={MOK_SPRINGS.responsive}
        className="h-full w-full"
      >
        <TiltContext.Provider value={enableTilt ? { x: innerX, y: innerY } : null}>
          {children}
        </TiltContext.Provider>
      </motion.div>
    </div>
  );
}

const TiltContext = React.createContext<{
  x: ReturnType<typeof useTransform<number, number>>;
  y: ReturnType<typeof useTransform<number, number>>;
} | null>(null);

/**
 * Optional decorative foreground layer inside a TiltCard (max 6px parallax drift).
 */
export function TiltLayer({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = React.useContext(TiltContext);
  if (!ctx) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div className={className} style={{ x: ctx.x, y: ctx.y }}>
      {children}
    </motion.div>
  );
}

/**
 * Shared layout morphing indicator for active tabs, segmented filters, and nav items.
 */
export function MorphIndicator({
  layoutId,
  className,
}: {
  layoutId: string;
  className?: string;
}) {
  return (
    <motion.span
      layoutId={layoutId}
      transition={MOK_SPRINGS.morph}
      aria-hidden="true"
      className={className}
    />
  );
}

/**
 * Smooth height & opacity spring expand/collapse panel (FAQ items, builder sections, QR panels).
 */
export function AnimatedCollapse({
  open,
  children,
  className,
}: {
  open: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="collapse-panel"
          initial={{ opacity: 0, height: 0 }}
          animate={{
            opacity: 1,
            height: 'auto',
            transition: {
              height: { duration: 0.28, ease: MOK_EASE.out },
              opacity: { duration: 0.22, delay: 0.04, ease: MOK_EASE.out },
            },
          }}
          exit={{
            opacity: 0,
            height: 0,
            transition: {
              height: { duration: 0.22, ease: MOK_EASE.exit },
              opacity: { duration: 0.12, ease: MOK_EASE.exit },
            },
          }}
          className={cx('overflow-hidden', className)}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Reusable morphing modal shell with dimmed backdrop and spring panel entrance/exit.
 */
export function MorphModal({
  open,
  onClose,
  children,
  panelClassName,
  backdropClassName,
  ariaLabel,
  role = 'dialog',
  layoutId,
  zIndexClass = 'z-[60]',
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  panelClassName?: string;
  backdropClassName?: string;
  ariaLabel?: string;
  role?: 'dialog' | 'alertdialog';
  layoutId?: string;
  zIndexClass?: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="mok-morph-modal-backdrop"
          variants={modalBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
          className={cx(
            'fixed inset-0 flex items-center justify-center p-4 bg-[var(--color-backdrop)]',
            zIndexClass,
            backdropClassName
          )}
        >
          <motion.div
            key="mok-morph-modal-panel"
            layoutId={layoutId}
            role={role}
            aria-modal="true"
            aria-label={ariaLabel}
            variants={modalPanelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className={cx('rounded-[12px] shadow-[var(--shadow-lg)]', panelClassName)}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Gentle scroll-linked vertical parallax layer reserved strictly for
 * decorative vector accents (e.g., hero left-side musical staff SVG).
 * NEVER applied to historical photography such as Taq Bostan.
 */
export function HeroParallaxLayer({
  targetRef,
  offsetY = 26,
  className,
  children,
}: {
  targetRef: React.RefObject<HTMLElement | null>;
  offsetY?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start start', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, prefersReduced ? 0 : offsetY]);
  const smoothY = useSpring(y, MOK_SPRINGS.gentle);

  return (
    <motion.div className={className} style={{ y: smoothY }}>
      {children}
    </motion.div>
  );
}
