import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

function DefaultFallback(): JSX.Element {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-bg-primary px-6 text-center">
      <p className="font-display text-3xl font-bold text-ink">
        Что-то пошло не так<span className="text-accent">.</span>
      </p>
      <p className="max-w-md text-sm text-ink-muted">
        Интерфейс перехватил ошибку и не дал сайту упасть. Перезагрузите страницу —
        обычно этого достаточно.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-full bg-accent px-8 py-3 text-sm font-bold text-white shadow-glow transition-transform hover:scale-105"
      >
        Перезагрузить
      </button>
    </div>
  );
}

/** Изолирует падения: секция ломается — сайт живёт. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[swadow] Перехвачена ошибка рендера:', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback ?? <DefaultFallback />;
    }
    return this.props.children;
  }
}