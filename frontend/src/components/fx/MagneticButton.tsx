import { useRef, type ReactNode } from 'react';
import { useMagnetic } from '../../hooks/useInteractions';
import { useSound } from '../../state/SoundContext';

interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'ghost';
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  ariaLabel?: string;
}

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold tracking-wide will-change-transform active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60';
const GHOST =
  'border border-accent/40 bg-transparent text-ink transition-colors duration-300 hover:border-accent hover:bg-accent/10';

/** Магнитная кнопка с живым градиентом и звуковым откликом. */
export function MagneticButton({
  children,
  onClick,
  variant = 'primary',
  className,
  type = 'button',
  disabled = false,
  ariaLabel,
}: MagneticButtonProps): JSX.Element {
  const ref = useRef<HTMLButtonElement>(null);
  const { play } = useSound();
  useMagnetic(ref);

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`${BASE} ${
        variant === 'primary' ? 'btn-gradient text-white shadow-glow hover:shadow-glow' : GHOST
      } ${className ?? ''}`}
      onClick={() => {
        if (disabled) return;
        play('click');
        onClick?.();
      }}
    >
      {children}
    </button>
  );
}