import { Counter } from '../components/fx/Counter';
import { Reveal } from '../components/fx/Reveal';
import { SectionHead } from '../components/ui/SectionHead';
import { useConfig } from '../state/ConfigContext';

/** Живые метрики: счётчики накручиваются при появлении в кадре. */
export function Metrics(): JSX.Element {
  const { config } = useConfig();

  return (
    <section id="metrics" className="section-shell !py-20" aria-labelledby="metrics-title">
      <SectionHead kicker="// Метрики" title={config.metrics.title} align="center" />
      <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {config.metrics.items.map((metric, index) => (
          <Reveal key={metric.id} delay={index * 0.08}>
            <div className="group glass glass-flow rounded-2xl p-8">
              <span className="progress-gradient mb-6 block h-px w-10 transition-all duration-700 group-hover:w-full" aria-hidden="true" />
              <Counter
                value={metric.value}
                decimals={metric.decimals}
                prefix={metric.prefix}
                suffix={metric.suffix}
                className="font-display text-4xl font-extrabold tabular-nums text-ink md:text-5xl"
              />
              <p className="mt-3 text-sm text-ink-muted">{metric.label}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}