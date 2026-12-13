import { Crosshair, Link2, RotateCcw } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  type PointerEvent,
} from 'react';
import { useSound } from '../../state/SoundContext';
import { useToast } from '../../state/ToastContext';
import type { MediaSlotConfig } from '../../types/site';

interface MediaSlotProps {
  slot: MediaSlotConfig;
  className?: string;
}

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const URL_PATTERN = /^(https?:\/\/|\/)/;

/** Дизайнерский медиа-слот: drag&drop файла, выбор кликом или вставка URL. */
export function MediaSlot({ slot, className }: MediaSlotProps): JSX.Element {
  const { push } = useToast();
  const { play } = useSound();
  const [preview, setPreview] = useState<string | null>(slot.src);
  const [dragOver, setDragOver] = useState(false);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlValue, setUrlValue] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const fineRef = useRef(false);

  useEffect(() => {
    fineRef.current = window.matchMedia('(pointer: fine)').matches;
  }, []);

  useEffect(() => {
    setPreview(slot.src);
  }, [slot.src]);

  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );

  const revokeObjectUrl = (): void => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  const applyFile = (file: File): void => {
    if (!file.type.startsWith('image/')) {
      push('error', 'Это не изображение', 'Поддерживаются JPG, PNG, WebP, AVIF, SVG.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      push('error', 'Файл слишком большой', 'Максимум 15 МБ для демо-превью.');
      return;
    }
    revokeObjectUrl();
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setPreview(url);
    play('success');
    push('success', 'Медиа подставлено', 'Так будет выглядеть слот с реальной фотографией.');
  };

  const onDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file) applyFile(file);
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (file) applyFile(file);
    event.target.value = '';
  };

  const onUrlSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const value = urlValue.trim();
    if (!URL_PATTERN.test(value)) {
      setUrlError('Нужен https://… или локальный /путь');
      return;
    }
    revokeObjectUrl();
    setPreview(value);
    setUrlOpen(false);
    setUrlValue('');
    setUrlError(null);
    play('click');
  };

  const onReset = (): void => {
    revokeObjectUrl();
    setPreview(slot.src);
    play('click');
  };

  const onParallax = (event: PointerEvent<HTMLDivElement>): void => {
    if (!fineRef.current) return;
    const frame = frameRef.current;
    if (!frame) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    frame.style.transform = `perspective(900px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translate3d(${(px * 8).toFixed(1)}px, ${(py * 8).toFixed(1)}px, 0)`;
  };

  const onParallaxLeave = (): void => {
    const frame = frameRef.current;
    if (frame) frame.style.transform = '';
  };

  return (
    <div
      role="group"
      aria-label={slot.alt}
      className={`group relative cursor-pointer overflow-hidden rounded-2xl border transition-colors duration-300 ${
        dragOver ? 'border-accent bg-accent/10' : 'border-accent/25 bg-bg-secondary/60'
      } ${className ?? ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onPointerMove={onParallax}
      onPointerLeave={onParallaxLeave}
      onClick={() => fileInputRef.current?.click()}
    >
      <div
        ref={frameRef}
        className="absolute inset-0 transition-transform duration-300 ease-out will-change-transform"
      >
        {preview ? (
          <img
            src={preview}
            alt={slot.alt}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="h-full w-full scale-[1.04] object-cover"
            onError={() => {
              push('error', 'Изображение не загрузилось', 'Проверьте URL — слот вернулся в режим плейсхолдера.');
              setPreview(null);
            }}
          />
        ) : (
          <div className="media-grid pointer-events-none absolute inset-0">
            <div className="media-scan" />
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
              <Crosshair size={26} className="text-accent/80" aria-hidden="true" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-accent-soft">
                [ {slot.label} // {slot.resolution} // MEDIA ]
              </p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-ink-faint">
                {dragOver ? 'Отпустите файл' : 'Drop · Click · URL'}
              </p>
            </div>
          </div>
        )}
      </div>

      <span className="media-corner media-corner--tl" aria-hidden="true" />
      <span className="media-corner media-corner--tr" aria-hidden="true" />
      <span className="media-corner media-corner--bl" aria-hidden="true" />
      <span className="media-corner media-corner--br" aria-hidden="true" />

      <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
        <button
          type="button"
          className="glass rounded-lg p-2 text-ink-muted transition-colors hover:text-accent-soft"
          aria-label="Подставить изображение по URL"
          onClick={(event) => {
            event.stopPropagation();
            setUrlOpen((open) => !open);
            setUrlError(null);
          }}
        >
          <Link2 size={14} aria-hidden="true" />
        </button>
        {preview && (
          <button
            type="button"
            className="glass rounded-lg p-2 text-ink-muted transition-colors hover:text-accent-soft"
            aria-label="Вернуть плейсхолдер"
            onClick={(event) => {
              event.stopPropagation();
              onReset();
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      {preview && (
        <span className="chip absolute bottom-3 left-3 backdrop-blur-md">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
          {slot.label} · LIVE
        </span>
      )}

      {urlOpen && (
        <form
          onSubmit={onUrlSubmit}
          className="glass absolute inset-x-3 bottom-3 rounded-xl p-3"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex gap-2">
            <input
              type="url"
              inputMode="url"
              autoFocus
              value={urlValue}
              onChange={(event) => {
                setUrlValue(event.target.value);
                setUrlError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') setUrlOpen(false);
              }}
              placeholder="https://… или /media/photo.jpg"
              className="input-glass flex-1 px-3 py-2 text-xs"
              aria-label="URL изображения"
            />
            <button
              type="submit"
              className="btn-gradient rounded-lg px-3 py-2 text-xs font-bold text-white"
            >
              OK
            </button>
          </div>
          {urlError && <p className="mt-2 text-xs text-accent-soft">{urlError}</p>}
        </form>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileChange}
        aria-hidden="true"
        tabIndex={-1}
      />
    </div>
  );
}