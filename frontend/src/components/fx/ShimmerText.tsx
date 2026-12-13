import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useInteractions';

type Tag = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface ShimmerTextProps {
  text: string;
  as?: Tag;
  className?: string;
  delay?: number;
  once?: boolean;
  glow?: boolean;
}

/**
 * Переливающийся градиентный текст. Градиент применён к ЛИСТОВОМУ элементу,
 * содержащему только текст: фон клипится строго по буквам и никогда не
 * выпадает прямоугольником за границы глифов.
 */
export function ShimmerText({
  text,
  as = 'span',
  className,
  delay = 0,
  once = true,
  glow = false,
}: ShimmerTextProps): JSX.Element {
  const reduced = useReducedMotion();
  const HtmlTag = as;

  return (
    <HtmlTag className={className} aria-label={text}>
      <motion.span
        aria-hidden="true"
        className={`shimmer-text inline-block ${glow ? 'shimmer-glow' : ''}`}
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: '0.55em' }}
        whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        viewport={{ once, amount: 0.3 }}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {text}
      </motion.span>
    </HtmlTag>
  );
}