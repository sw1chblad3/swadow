import { Clock3, Sparkles, UserRound } from 'lucide-react';
import { ChatBot } from '../components/ui/ChatBot';
import { Reveal } from '../components/fx/Reveal';
import { SectionHead } from '../components/ui/SectionHead';
import { useConfig } from '../state/ConfigContext';

const FEATURES = [
  {
    icon: <Clock3 size={17} aria-hidden="true" />,
    title: 'Отвечает за 2 секунды',
    text: 'Цены, сроки, стек и свободные слоты — без ожидания человека.',
  },
  {
    icon: <Sparkles size={17} aria-hidden="true" />,
    title: 'Знает контент сайта',
    text: 'Ответы собраны из вашего конфига: меняются вместе с пресетом.',
  },
  {
    icon: <UserRound size={17} aria-hidden="true" />,
    title: 'Передаёт диалог мне',
    text: 'Нестандартный вопрос уходит мне лично вместе с контекстом переписки.',
  },
];

/** Секция «Бот 24/7»: интерактивная заглушка автоответчика. */
export function Bot(): JSX.Element {
  const { config } = useConfig();

  return (
    <section id="bot" className="section-shell" aria-labelledby="bot-title">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionHead kicker="// Бот 24/7" title={config.bot.title} subtitle={config.bot.subtitle} />
          <div className="mt-10 flex flex-col gap-4">
            {FEATURES.map((feature, index) => (
              <Reveal key={feature.title} delay={0.1 + index * 0.08}>
                <div className="glass flex items-start gap-4 rounded-2xl p-5 transition-colors duration-300 hover:border-accent/50">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-soft">
                    {feature.icon}
                  </span>
                  <span>
                    <span className="block font-display text-base font-bold text-ink">{feature.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-ink-muted">{feature.text}</span>
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal delay={0.15}>
          <ChatBot bot={config.bot} />
        </Reveal>
      </div>
    </section>
  );
}