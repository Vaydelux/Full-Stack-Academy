'use client';

import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, useReducedMotion } from 'framer-motion';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* ------------------------------------------------------------------ */
/* GlassCard                                                           */
/* ------------------------------------------------------------------ */

export interface GlassCardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'aside';
  interactive?: boolean;
  elevated?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children?: ReactNode;
}

const CARD_PADDING: Record<NonNullable<GlassCardProps['padding']>, string> = {
  none: '',
  sm: 'p-3.5 sm:p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function GlassCard({
  as = 'div',
  interactive = false,
  elevated = false,
  padding = 'md',
  className,
  children,
  ...rest
}: GlassCardProps) {
  const Component = as;
  return (
    <Component
      className={cn(
        elevated ? 'liquid-glass-elevated' : 'liquid-glass-card',
        'min-w-0 rounded-[24px] transition-[transform,box-shadow,border-color,background-color] duration-200',
        CARD_PADDING[padding],
        interactive &&
          'cursor-pointer hover:-translate-y-0.5 hover:border-[var(--accent-border,var(--accent-soft-border))] hover:shadow-[0_14px_38px_-14px_rgba(15,23,42,0.22)] active:translate-y-0 dark:hover:shadow-[0_18px_44px_-16px_rgba(0,0,0,0.65)]',
        className
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}

/* ------------------------------------------------------------------ */
/* GlassPill                                                           */
/* ------------------------------------------------------------------ */

export interface GlassPillProps extends HTMLAttributes<HTMLElement> {
  as?: 'span' | 'button';
  active?: boolean;
  size?: 'sm' | 'md';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  children?: ReactNode;
}

export function GlassPill({
  as,
  active = false,
  size = 'sm',
  type = 'button',
  disabled = false,
  className,
  onClick,
  children,
  ...rest
}: GlassPillProps) {
  const isButton = as === 'button' || (as === undefined && typeof onClick === 'function');
  const sharedClasses = cn(
    active ? 'glass-accent-pill' : 'liquid-glass-pill',
    'inline-flex max-w-full items-center justify-center gap-1.5 rounded-full font-medium tracking-[-0.01em] transition-[transform,background-color,border-color,color,box-shadow] duration-150',
    size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-[13px]',
    isButton &&
      'cursor-pointer select-none active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
    className
  );

  if (isButton) {
    return (
      <button
        type={type}
        disabled={disabled}
        onClick={onClick}
        className={sharedClasses}
        {...rest}
      >
        {children}
      </button>
    );
  }

  return (
    <span className={sharedClasses} {...rest}>
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* GlassBadge                                                          */
/* ------------------------------------------------------------------ */

export type GlassBadgeTone = 'accent' | 'emerald' | 'amber' | 'neutral';

export interface GlassBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: GlassBadgeTone;
  size?: 'xs' | 'sm';
  dot?: boolean;
  children?: ReactNode;
}

const BADGE_TONES: Record<GlassBadgeTone, string> = {
  accent: 'glass-accent-pill',
  emerald:
    'border border-emerald-500/25 bg-emerald-500/[0.11] text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/[0.12] dark:text-emerald-300',
  amber:
    'border border-amber-500/25 bg-amber-500/[0.12] text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/[0.12] dark:text-amber-300',
  neutral:
    'border border-slate-900/[0.09] bg-slate-900/[0.045] text-slate-700 dark:border-white/[0.12] dark:bg-white/[0.065] dark:text-slate-200',
};

const BADGE_DOT_TONES: Record<GlassBadgeTone, string> = {
  accent: 'bg-[var(--accent)]',
  emerald: 'bg-emerald-500 dark:bg-emerald-400',
  amber: 'bg-amber-500 dark:bg-amber-400',
  neutral: 'bg-slate-400 dark:bg-slate-400',
};

export function GlassBadge({
  tone = 'neutral',
  size = 'xs',
  dot = false,
  className,
  children,
  ...rest
}: GlassBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold leading-none tracking-[-0.005em] backdrop-blur-md',
        size === 'xs' ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs',
        BADGE_TONES[tone],
        className
      )}
      {...rest}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn('h-1.5 w-1.5 shrink-0 rounded-full', BADGE_DOT_TONES[tone])}
        />
      )}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* GlassProgressRing                                                   */
/* ------------------------------------------------------------------ */

export interface GlassProgressRingProps {
  percent: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  className?: string;
  ariaLabel?: string;
  children?: ReactNode;
}

export function GlassProgressRing({
  percent,
  size = 32,
  stroke = 3,
  color = 'var(--accent)',
  trackColor = 'rgba(128, 136, 152, 0.22)',
  className,
  ariaLabel,
  children,
}: GlassProgressRingProps) {
  const clamped = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  const radius = Math.max(1, (size - stroke) / 2);
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <span
      role={ariaLabel ? 'progressbar' : undefined}
      aria-label={ariaLabel}
      aria-valuenow={ariaLabel ? Math.round(clamped) : undefined}
      aria-valuemin={ariaLabel ? 0 : undefined}
      aria-valuemax={ariaLabel ? 100 : undefined}
      style={{ width: size, height: size }}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
        className="-rotate-90 overflow-visible"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      {children ? (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {children}
        </span>
      ) : null}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* GlassSegmentedControl                                               */
/* ------------------------------------------------------------------ */

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  ariaLabel?: string;
  badge?: string | number;
}

export interface GlassSegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  layoutId?: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  layoutId,
  size = 'sm',
  fullWidth = false,
  className,
}: GlassSegmentedControlProps<T>) {
  const autoId = useId();
  const prefersReducedMotion = useReducedMotion();
  const thumbId = layoutId ?? `glass-segment-${autoId}`;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn(
        'liquid-glass-inset inline-flex items-center gap-0.5 rounded-[14px] p-1',
        fullWidth && 'flex w-full',
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            aria-label={opt.ariaLabel ?? opt.label}
            onClick={() => onChange(opt.value)}
            className={cn(
              'relative inline-flex min-w-0 items-center justify-center gap-1.5 rounded-[10px] font-semibold tracking-[-0.01em] transition-colors duration-150 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]',
              fullWidth && 'flex-1',
              size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-[13px]',
              active
                ? 'text-slate-950 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            )}
          >
            {active && (
              <motion.span
                layoutId={thumbId}
                aria-hidden="true"
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 460, damping: 34, mass: 0.8 }
                }
                className="pointer-events-none absolute inset-0 rounded-[10px] bg-white/92 shadow-[0_1px_4px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] ring-1 ring-slate-900/[0.05] dark:bg-white/[0.14] dark:shadow-[0_2px_10px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.2)] dark:ring-white/[0.09]"
              />
            )}
            <span className="relative z-10 inline-flex min-w-0 items-center gap-1.5">
              {opt.icon ? <span className="shrink-0">{opt.icon}</span> : null}
              <span className="truncate">{opt.label}</span>
              {opt.badge !== undefined ? (
                <span className="rounded-full bg-slate-900/[0.07] px-1.5 py-0.5 text-[10px] font-semibold leading-none tabular-nums text-slate-600 dark:bg-white/[0.12] dark:text-slate-300">
                  {opt.badge}
                </span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
