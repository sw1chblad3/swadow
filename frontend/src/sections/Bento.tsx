import { Reveal } from '../components/fx/Reveal';
import { Speedometer } from '../components/fx/Speedometer';
import { SpotlightCard } from '../components/fx/SpotlightCard';
import { SectionHead } from '../components/ui/SectionHead';
import { useConfig } from '../state/ConfigContext';
import type { BentoItem } from '../types/site';

function BarsViz(): JSX.Element {
  const heights = [40, 65, 50, 80, 58, 90, 70];
  return (
    <div className="flex h-full items-end gap-1.5" aria-hidden="true">
      {heights.map((height, index) => (
        <div
          key={index}
          className="viz-bar"
          style={{ height: `${height}%`, animationDelay: `${index * 0.18}s`, animationDuration: `${1.6 + index * 0.13}s` }}
        />
      ))}
    </div>
  );
}

function OrbitViz(): JSX.Element {
  return (
    <div className="relative mx-auto h-24 w-24" aria-hidden="true">
      <span className="absolute inset-0 rounded-full border border-accent/25" />
      <span className="absolute inset-3 animate-spin-slow rounded-full border border-dashed border-accent/20" />
      <span className="viz-orbit absolute inset-0">
        <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-accent shadow-glow-sm" />
      </span>
      <span className="absolute inset-0 m-auto h-3 w-3 animate-pulse rounded-full bg-accent-soft" />
    </div>
  );
}

function PulseViz(): JSX.Element {
  return (
    <div className="relative mx-auto h-24 w-24" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className="viz-ping absolute inset-0 rounded-full border border-accent/40"
          style={{ animationDelay: `${index * 0.9}s` }}
        />
      ))}
      <span className="absolute inset-0 m-auto h-2.5 w-2.5 rounded-full bg-accent shadow-glow-sm" />
    </div>
  );
}

function GridViz(): JSX.Element {
  return (
    <div className="mx-auto grid h-24 w-24 grid-cols-3 gap-1.5" aria-hidden="true">
      {Array.from({ length: 9 }, (_, index) => (
        <span key={index} className="viz-cell rounded-md border border-accent/20" style={{ animationDelay: `${index * 0.22}s` }} />
      ))}
    </div>
  );
}

function Viz({ item }: { item: BentoItem }): JSX.Element | null {
  switch (item.viz) {
    case 'spark':
      return <Speedometer label={item.title} />;
    case 'bars':
      return <BarsViz />;
    case 'orbit':
      return <OrbitViz />;
    case 'pulse':
      return <PulseViz />;
    case 'grid':
      return <GridViz />;
    case 'none':
      return null;
  }
}

const SPANS = [
  'md:col-span-4 md:row-span-2',
  'md:col-span-2',
  'md:col-span-2',
  'md:col-span-2',
  'md:col-span-2',
  'md:col-span-2',
];

/** Бенто-сетка: спидометр скорости, живые графики, фонарик и 3D-наклон. */
export function Bento(): JSX.Element {
  const { config } = useConfig();

  return (
    <section id="studio" className="section-shell" aria-labelledby="studio-title">
      <SectionHead kicker="// Преимущества" title={config.bento.title} subtitle={config.bento.subtitle} />
      <div className="mt-14 grid auto-rows-[minmax(200px,auto)] grid-cols-1 gap-4 md:grid-cols-6">
        {config.bento.items.map((item, index) => (
          <Reveal key={item.id} delay={index * 0.06} className={SPANS[index] ?? ''}>
            <SpotlightCard className="glass-flow flex h-full flex-col gap-4 p-6">
              {item.viz !== 'none' ? (
                <div className={item.viz === 'spark' ? 'h-44 md:h-56' : 'h-24'}>
                  <Viz item={item} />
                </div>
              ) : (
                item.metric && (
                  <p className="text-glow font-display text-4xl font-extrabold text-accent">{item.metric.value}</p>
                )
              )}
              <div className="mt-auto">
                <h3 className="font-display text-lg font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.text}</p>
                {item.metric && item.viz !== 'none' && (
                  <p className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-2xl font-extrabold text-accent-soft">{item.metric.value}</span>
                    <span className="text-xs uppercase tracking-wider text-ink-faint">{item.metric.label}</span>
                  </p>
                )}
                {item.metric && item.viz === 'none' && (
                  <p className="mt-1 text-xs uppercase tracking-wider text-ink-faint">{item.metric.label}</p>
                )}
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}