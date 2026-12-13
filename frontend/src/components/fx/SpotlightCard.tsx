import { useRef, type ComponentPropsWithoutRef } from 'react';
import { useSpotlight, useTilt } from '../../hooks/useInteractions';

type SpotlightCardProps = ComponentPropsWithoutRef<'div'>;

/** Стеклянная карточка: фонарик за курсором + мягкий 3D-наклон. */
export function SpotlightCard({ children, className, ...rest }: SpotlightCardProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useSpotlight(ref);
  useTilt(ref);
  return (
    <div ref={ref} className={`spotlight-card ${className ?? ''}`} {...rest}>
      {children}
    </div>
  );
}