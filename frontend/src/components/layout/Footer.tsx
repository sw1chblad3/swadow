import { ArrowUp, ArrowUpRight, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { ShimmerText } from '../fx/ShimmerText';
import { Reveal } from '../fx/Reveal';
import { formatPhone } from '../../lib/format';
import { useConfig } from '../../state/ConfigContext';
import { useScroll } from '../../state/ScrollContext';

/** Монументальный футер: градиентный вордмарк, контакты, кредит siqre. */
export function Footer(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-bg-secondary/60">
      <div className="mx-auto w-full max-w-[1600px] px-5 pb-10 pt-16 md:px-10">
        <ShimmerText
          as="div"
          text={config.brand.name}
          glow
          className="footer-word block text-center font-display font-extrabold"
        />
        <p className="mt-6 text-center text-[11px] font-semibold uppercase tracking-[0.34em] text-ink-faint">
          {config.footer.note}
        </p>

        <div className="mt-16 grid gap-10 border-t border-white/5 pt-12 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal>
            <p className="font-display text-lg font-bold text-ink">{config.brand.name}</p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
              {config.brand.tagline}.
            </p>
            <span className="chip mt-5">White-Label Engine v1.2</span>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-ink-faint">Навигация</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {config.nav.map((item) => (
                <li key={item.href}>
                  <button
                    type="button"
                    onClick={() => scrollTo(item.href)}
                    className="text-sm text-ink-muted transition-colors hover:text-accent-soft"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-ink-faint">Социальные сети</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {config.contacts.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-accent-soft"
                  >
                    {social.label}
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-ink-faint">Контакты</p>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-ink-muted">
              <li>
                <a href={`tel:${config.contacts.phone}`} className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft">
                  <Phone size={14} className="text-accent" aria-hidden="true" />
                  {formatPhone(config.contacts.phone)}
                </a>
              </li>
              <li>
                <a href={`mailto:${config.contacts.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft">
                  <Mail size={14} className="text-accent" aria-hidden="true" />
                  {config.contacts.email}
                </a>
              </li>
              <li>
                <a href={config.contacts.telegram} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft">
                  <Send size={14} className="text-accent" aria-hidden="true" />
                  Telegram
                </a>
              </li>
              <li>
                <a href={config.contacts.max} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2 transition-colors hover:text-accent-soft">
                  <MessageCircle size={14} className="text-accent" aria-hidden="true" />
                  Max
                </a>
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPin size={14} className="text-accent" aria-hidden="true" />
                {config.contacts.location}
              </li>
            </ul>
          </Reveal>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-white/5 pt-7 sm:flex-row">
          <p className="text-xs text-ink-faint">© {year} {config.footer.legal}</p>
          <p className="text-xs text-ink-faint">
            Разработано <span className="font-semibold text-accent-soft">{config.brand.developer}</span> · Python × TypeScript
          </p>
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="grid h-11 w-11 place-items-center rounded-full border border-accent/40 text-accent-soft transition-all duration-300 hover:bg-accent hover:text-white hover:shadow-glow"
            aria-label="Вернуться наверх"
          >
            <ArrowUp size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}