'use client';

import Link from 'next/link';
import { cn } from '@/lib/utils';
import styles from './CtaButton.module.css';

function Arrows() {
  return (
    <span className={styles.arrows} aria-hidden="true">
      <svg className={cn(styles.arrow, styles.one)} viewBox="0 0 8 12">
        <path d="M0 0 L8 6 L0 12 Z" fill="white" />
      </svg>
      <svg className={cn(styles.arrow, styles.two)} viewBox="0 0 8 12">
        <path d="M0 0 L8 6 L0 12 Z" fill="white" />
      </svg>
      <svg className={cn(styles.arrow, styles.three)} viewBox="0 0 8 12">
        <path d="M0 0 L8 6 L0 12 Z" fill="white" />
      </svg>
    </span>
  );
}

type BaseProps = {
  label: string;
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
  disabled?: boolean;
};

type ButtonProps = BaseProps & {
  href?: undefined;
  type?: 'button' | 'submit';
  onClick?: () => void;
};

type LinkProps = BaseProps & {
  href: string;
  target?: string;
  rel?: string;
};

export function CtaButton(props: ButtonProps | LinkProps) {
  const { label, variant = 'primary', size = 'md', fullWidth, className, disabled } = props;

  const classes = cn(
    styles.cta,
    variant === 'secondary' && styles.ctaSecondary,
    size === 'sm' && styles.ctaSm,
    size === 'lg' && styles.ctaLg,
    fullWidth && styles.full,
    className
  );

  const content = (
    <>
      <span className={styles.span}>{label}</span>
      <span className={styles.second}>
        <Arrows />
      </span>
    </>
  );

  if ('href' in props && props.href) {
    return (
      <Link href={props.href} target={props.target} rel={props.rel} className={classes}>
        {content}
      </Link>
    );
  }

  const buttonProps = props as ButtonProps;

  return (
    <button
      type={buttonProps.type || 'button'}
      className={classes}
      onClick={buttonProps.onClick}
      disabled={disabled}
    >
      {content}
    </button>
  );
}
