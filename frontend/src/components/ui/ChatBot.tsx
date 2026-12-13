import { Bot as BotIcon, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useSound } from '../../state/SoundContext';
import type { BotConfig } from '../../types/site';

interface ChatMessage {
  id: number;
  from: 'bot' | 'user';
  text: string;
}

interface ChatBotProps {
  bot: BotConfig;
}

/** Демо-бот 24/7: локальные автоответы по ключевым словам, typing-индикатор, быстрые кнопки. */
export function ChatBot({ bot }: ChatBotProps): JSX.Element {
  const { play } = useSound();
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: 0, from: 'bot', text: bot.greeting }]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const idRef = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    setMessages([{ id: 0, from: 'bot', text: bot.greeting }]);
  }, [bot.greeting]);

  useEffect(() => {
    const box = scrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, typing]);

  useEffect(
    () => () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const replyFor = (text: string): string => {
    const lower = text.toLowerCase();
    const match = bot.answers.find((answer) => answer.keys.some((key) => lower.includes(key)));
    return match ? match.text : bot.fallback;
  };

  const send = (raw: string): void => {
    const text = raw.trim();
    if (!text || typing) return;
    play('click');
    idRef.current += 1;
    const userMessage: ChatMessage = { id: idRef.current, from: 'user', text };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setTyping(true);
    const timer = window.setTimeout(() => {
      idRef.current += 1;
      setMessages((prev) => [...prev, { id: idRef.current, from: 'bot', text: replyFor(text) }]);
      setTyping(false);
    }, 850 + Math.random() * 500);
    timersRef.current.push(timer);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    send(input);
  };

  return (
    <div className="glass glass-flow flex h-[520px] flex-col overflow-hidden rounded-3xl">
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent-soft">
          <BotIcon size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink">Автоответчик siqre</p>
          <p className="flex items-center gap-1.5 text-[11px] text-ink-faint">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
            Онлайн · отвечает мгновенно
          </p>
        </div>
        <span className="chip">24/7</span>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={message.from === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}
          >
            {message.text}
          </div>
        ))}
        {typing && (
          <div className="chat-bubble-bot inline-flex gap-1.5" aria-label="Бот печатает">
            <span className="chat-dot" />
            <span className="chat-dot" style={{ animationDelay: '0.15s' }} />
            <span className="chat-dot" style={{ animationDelay: '0.3s' }} />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 px-5 pb-3">
        {bot.quickReplies.map((reply) => (
          <button
            key={reply}
            type="button"
            onClick={() => send(reply)}
            className="rounded-full border border-accent/30 px-3 py-1.5 text-[11px] font-semibold text-accent-soft transition-colors hover:bg-accent/10"
          >
            {reply}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex gap-2 border-t border-white/10 px-5 py-4">
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Спросите про цену, сроки, стек…"
          className="input-glass flex-1"
          aria-label="Сообщение боту"
          maxLength={200}
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          className="btn-gradient grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white shadow-glow-sm disabled:opacity-50"
          aria-label="Отправить сообщение"
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
      <p className="border-t border-white/5 px-5 py-2.5 text-[10px] text-ink-faint">{bot.note}</p>
    </div>
  );
}