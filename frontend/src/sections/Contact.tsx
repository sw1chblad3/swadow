import { AnimatePresence, motion } from 'framer-motion';
import {
  Calculator as CalcIcon,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { MagneticButton } from '../components/fx/MagneticButton';
import { Reveal } from '../components/fx/Reveal';
import { SectionHead } from '../components/ui/SectionHead';
import { ApiError, submitLead } from '../lib/api';
import { formatMoney, formatPhone, pluralDays } from '../lib/format';
import { useConfig } from '../state/ConfigContext';
import { useSound } from '../state/SoundContext';
import { useToast } from '../state/ToastContext';
import type { LeadResponse, Quote } from '../types/site';

interface ContactProps {
  quote: Quote | null;
}

interface FormValues {
  name: string;
  email: string;
  company: string;
  message: string;
  website: string;
  consent: boolean;
}

type FieldName = 'name' | 'email' | 'message' | 'consent';
type FormErrors = Partial<Record<FieldName, string>>;

const INITIAL: FormValues = { name: '', email: '', company: '', message: '', website: '', consent: false };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const name = values.name.trim();
  if (name.length < 2) errors.name = 'Минимум 2 символа — как к вам обращаться?';
  else if (name.length > 80) errors.name = 'Слишком длинное имя (до 80 символов).';
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Похоже, в email опечатка.';
  const message = values.message.trim();
  if (message.length < 10) errors.message = 'Расскажите чуть подробнее — от 10 символов.';
  else if (message.length > 2000) errors.message = 'Максимум 2000 символов.';
  if (!values.consent) errors.consent = 'Нужно согласие на обработку данных.';
  return errors;
}

function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return 'Сервер недоступен. Напишите мне напрямую — кнопки слева.';
    if (error.status === 429) return 'Слишком много отправок. Подождите минуту и попробуйте снова.';
    if (error.status === 422) return 'Сервер отклонил данные. Проверьте поля формы.';
    if (error.status === 503) return 'Хранилище временно недоступно. Попробуйте позже или напишите напрямую.';
    return error.message;
  }
  return 'Неизвестная ошибка. Попробуйте ещё раз.';
}

/** Премиум-форма: live-валидация, honeypot, защита от двойной отправки, копирование email. */
export function Contact({ quote }: ContactProps): JSX.Element {
  const { config, presetId } = useConfig();
  const { push } = useToast();
  const { play } = useSound();
  const [values, setValues] = useState<FormValues>(INITIAL);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState<LeadResponse | null>(null);
  const pendingRef = useRef(false);

  const errors = validate(values);
  const showError = (field: FieldName): string | undefined =>
    touched[field] || submitted ? errors[field] : undefined;

  const set = <K extends keyof FormValues>(field: K, value: FormValues[K]): void => {
    setValues((prev) => ({ ...prev, [field]: value }));
  };
  const blur = (field: FieldName): void => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const budgetLabel = quote
    ? `${formatMoney(quote.price, config.calculator.currency)} / ${quote.days} ${pluralDays(quote.days)}`
    : null;

  const copyEmail = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(config.contacts.email);
      play('success');
      push('success', 'Email скопирован', config.contacts.email);
    } catch {
      push('error', 'Не удалось скопировать', `Скопируйте вручную: ${config.contacts.email}`);
    }
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (pendingRef.current) return;
    setSubmitted(true);
    const currentErrors = validate(values);
    const firstInvalid: FieldName | undefined = (['name', 'email', 'message', 'consent'] as const).find(
      (field) => currentErrors[field] !== undefined,
    );
    if (firstInvalid) {
      document.getElementById(`lead-${firstInvalid}`)?.focus();
      play('error');
      return;
    }
    pendingRef.current = true;
    setPending(true);
    try {
      const response = await submitLead({
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
        company: values.company.trim() || null,
        budget: budgetLabel,
        preset: presetId,
        website: values.website,
        consent: values.consent,
      });
      setSent(response);
      play('success');
      push('success', 'Заявка отправлена', response.message);
    } catch (error) {
      play('error');
      push('error', 'Не удалось отправить', describeError(error));
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  const resetForm = (): void => {
    setValues(INITIAL);
    setTouched({});
    setSubmitted(false);
    setSent(null);
  };

  const channels = [
    { href: `tel:${config.contacts.phone}`, icon: <Phone size={17} aria-hidden="true" />, caption: 'Телефон', value: formatPhone(config.contacts.phone), external: false },
    { href: config.contacts.telegram, icon: <Send size={17} aria-hidden="true" />, caption: 'Telegram — самый быстрый канал', value: '@siqre', external: true },
    { href: config.contacts.max, icon: <MessageCircle size={17} aria-hidden="true" />, caption: 'Max', value: 'Написать в Max', external: true },
    { href: `mailto:${config.contacts.email}`, icon: <Mail size={17} aria-hidden="true" />, caption: 'Почта', value: config.contacts.email, external: false },
  ];

  return (
    <section id="contact" className="section-shell" aria-labelledby="contact-title">
      <div className="grid gap-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <SectionHead kicker="// Контакт" title={config.contacts.title} subtitle={config.contacts.subtitle} />
          <Reveal delay={0.18}>
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {channels.map((channel) => (
                <a
                  key={channel.caption}
                  href={channel.href}
                  {...(channel.external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
                  className="glass group flex items-center gap-4 rounded-2xl p-4 transition-colors hover:border-accent/60"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent-soft">
                    {channel.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs text-ink-faint">{channel.caption}</span>
                    <span className="block truncate text-sm font-semibold text-ink group-hover:text-accent-soft">
                      {channel.value}
                    </span>
                  </span>
                </a>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.24}>
            <button
              type="button"
              onClick={() => void copyEmail()}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-ink-muted transition-colors hover:border-accent hover:text-accent-soft"
            >
              <Copy size={13} className="text-accent" aria-hidden="true" />
              Скопировать email
            </button>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-6 flex flex-wrap items-center gap-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
              <span className="flex items-center gap-2">
                <MapPin size={13} className="text-accent" aria-hidden="true" />
                {config.contacts.location}
              </span>
              <span className="flex items-center gap-2">
                <Clock size={13} className="text-accent" aria-hidden="true" />
                Ответ в течение 24 часов
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <div className="glass glass-flow relative rounded-3xl p-6 md:p-9">
            <AnimatePresence mode="wait" initial={false}>
              {sent ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex min-h-[420px] flex-col items-center justify-center gap-5 text-center"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
                    className="text-accent"
                  >
                    <CheckCircle2 size={64} aria-hidden="true" />
                  </motion.span>
                  <p className="font-display text-2xl font-extrabold text-ink">Заявка №{sent.id} принята</p>
                  <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
                    {sent.message} Если вопрос срочный — пишите в Telegram или Max, отвечаю быстрее.
                  </p>
                  <MagneticButton variant="ghost" onClick={resetForm}>
                    Отправить ещё одну
                  </MagneticButton>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={(event) => void onSubmit(event)}
                  noValidate
                  className="flex flex-col gap-5"
                >
                  {budgetLabel && (
                    <span className="chip self-start">
                      <CalcIcon size={12} aria-hidden="true" />
                      Ваш расчёт: {budgetLabel}
                    </span>
                  )}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="lead-name" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Имя *
                      </label>
                      <input
                        id="lead-name"
                        type="text"
                        autoComplete="name"
                        maxLength={80}
                        className="input-glass"
                        placeholder="Как к вам обращаться"
                        value={values.name}
                        onChange={(event) => set('name', event.target.value)}
                        onBlur={() => blur('name')}
                        aria-invalid={showError('name') !== undefined}
                        aria-describedby={showError('name') ? 'lead-name-error' : undefined}
                      />
                      {showError('name') && (
                        <p id="lead-name-error" className="mt-2 text-xs text-accent-soft">{showError('name')}</p>
                      )}
                    </div>
                    <div>
                      <label htmlFor="lead-email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                        Email *
                      </label>
                      <input
                        id="lead-email"
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        className="input-glass"
                        placeholder="you@company.com"
                        value={values.email}
                        onChange={(event) => set('email', event.target.value)}
                        onBlur={() => blur('email')}
                        aria-invalid={showError('email') !== undefined}
                        aria-describedby={showError('email') ? 'lead-email-error' : undefined}
                      />
                      {showError('email') && (
                        <p id="lead-email-error" className="mt-2 text-xs text-accent-soft">{showError('email')}</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="lead-company" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Компания
                    </label>
                    <input
                      id="lead-company"
                      type="text"
                      autoComplete="organization"
                      maxLength={80}
                      className="input-glass"
                      placeholder="Необязательно"
                      value={values.company}
                      onChange={(event) => set('company', event.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="lead-message" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      О задаче *
                    </label>
                    <textarea
                      id="lead-message"
                      rows={5}
                      maxLength={2000}
                      className="input-glass resize-none"
                      placeholder="Что за продукт, какие цели, есть ли референсы и дедлайн…"
                      value={values.message}
                      onChange={(event) => set('message', event.target.value)}
                      onBlur={() => blur('message')}
                      aria-invalid={showError('message') !== undefined}
                      aria-describedby={showError('message') ? 'lead-message-error' : undefined}
                    />
                    <div className="mt-2 flex items-center justify-between">
                      {showError('message') ? (
                        <p id="lead-message-error" className="mt-2 text-xs text-accent-soft">{showError('message')}</p>
                      ) : (
                        <span />
                      )}
                      <span className="text-[10px] font-semibold text-ink-faint">{values.message.length}/2000</span>
                    </div>
                  </div>

                  <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="lead-website">Сайт</label>
                    <input
                      id="lead-website"
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={(event) => set('website', event.target.value)}
                    />
                  </div>

                  <div>
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        id="lead-consent"
                        type="checkbox"
                        className="peer sr-only"
                        checked={values.consent}
                        onChange={(event) => {
                          set('consent', event.target.checked);
                          blur('consent');
                        }}
                        aria-invalid={showError('consent') !== undefined}
                      />
                      <span className="checkbox-box mt-0.5" aria-hidden="true">
                        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none">
                          <path d="M2 6.5L4.5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <span className="text-xs leading-relaxed text-ink-muted">
                        Соглашаюсь на обработку персональных данных. Заявка уйдёт только разработчику — никакого спама.
                      </span>
                    </label>
                    {showError('consent') && <p className="mt-2 text-xs text-accent-soft">{showError('consent')}</p>}
                  </div>

                  <MagneticButton type="submit" disabled={pending} className="w-full">
                    {pending ? (
                      <>
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        Отправляем…
                      </>
                    ) : (
                      <>
                        <Send size={15} aria-hidden="true" />
                        Отправить заявку
                      </>
                    )}
                  </MagneticButton>
                  <p className="flex items-center justify-center gap-2 text-[11px] text-ink-faint">
                    <ShieldCheck size={13} className="text-accent" aria-hidden="true" />
                    Защита от спама: rate-limit, honeypot, санитизация ввода
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}