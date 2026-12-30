import React from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { MOK_SPRINGS, toastVariants } from '../../lib/motion';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary';

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  iconOnly?: boolean;
  children?: React.ReactNode;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'mok-btn-primary',
  secondary: 'mok-btn-secondary',
  tertiary: 'mok-btn-ghost',
};

export function Button({
  variant = 'primary',
  iconOnly = false,
  className = '',
  type = 'button',
  disabled,
  ...props
}: ButtonProps) {
  const prefersReduced = useReducedMotion();
  const interactive = !disabled && !prefersReduced;

  return (
    <motion.button
      type={type}
      disabled={disabled}
      data-motion-spring="true"
      whileHover={interactive ? { y: -1 } : undefined}
      whileTap={interactive ? { scale: 0.97, y: 0 } : undefined}
      transition={MOK_SPRINGS.responsive}
      className={`${VARIANT_CLASS[variant]} ${iconOnly ? 'w-11 h-11 p-0' : ''} ${className}`}
      {...props}
    />
  );
}

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export function Card({ interactive = false, className = '', ...props }: CardProps) {
  return (
    <div
      className={`${interactive ? 'mok-card-interactive' : 'mok-card'} ${className}`}
      {...props}
    />
  );
}

export type FeedbackTone = 'success' | 'warning' | 'error' | 'info';

export function FeedbackNotice({
  tone,
  children,
  className = '',
}: {
  tone: FeedbackTone;
  children: React.ReactNode;
  className?: string;
}) {
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'info' ? Info : AlertCircle;
  const colorVar =
    tone === 'success'
      ? 'var(--color-success)'
      : tone === 'warning'
        ? 'var(--color-warning)'
        : tone === 'error'
          ? 'var(--color-error)'
          : 'var(--color-accent)';
  const bgVar =
    tone === 'success'
      ? 'var(--color-success-soft)'
      : tone === 'warning'
        ? 'var(--color-warning-soft)'
        : tone === 'error'
          ? 'var(--color-error-soft)'
          : 'var(--color-accent-soft)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={MOK_SPRINGS.gentle}
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2 p-3 text-sm rounded-lg border ${className}`}
      style={{
        backgroundColor: bgVar,
        borderColor: colorVar,
        color: colorVar,
      }}
    >
      <Icon className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
      <span className="text-[var(--color-text)]">{children}</span>
    </motion.div>
  );
}

export function Toast({
  message,
  tone = 'info',
  onClose,
}: {
  message: string;
  tone?: FeedbackTone;
  onClose: () => void;
}) {
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info;
  const accentColor =
    tone === 'success'
      ? 'var(--color-success)'
      : tone === 'warning'
        ? 'var(--color-warning)'
        : tone === 'error'
          ? 'var(--color-error)'
          : 'var(--color-accent)';

  return (
    <motion.div
      role={tone === 'error' ? 'alert' : 'status'}
      variants={toastVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed bottom-6 end-6 z-[var(--z-toast)] flex items-center gap-3 px-4 py-3 border max-w-sm rounded-[8px] shadow-[var(--shadow-lg)]"
      style={{
        backgroundColor: 'var(--color-surface-overlay)',
        borderColor: 'var(--color-border-strong)',
        color: 'var(--color-text)',
      }}
    >
      <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} style={{ color: accentColor }} />
      <span className="text-sm flex-1">{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="mok-btn-ghost w-11 h-11 p-0 -me-2"
      >
        <X className="w-4 h-4" strokeWidth={1.75} />
      </button>
    </motion.div>
  );
}
