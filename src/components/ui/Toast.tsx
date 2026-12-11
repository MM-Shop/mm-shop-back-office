import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '@/utils/classNames';

export type ToastTone = 'ok' | 'err';
export type ToastFn = (msg: string, tone?: ToastTone) => void;

interface ToastItem {
  id: string;
  msg: string;
  tone: ToastTone;
}

const ToastContext = createContext<ToastFn | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const push = useCallback<ToastFn>((msg, tone = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, msg, tone }]);
    const handle = setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
      timers.current.delete(id);
    }, 3200);
    timers.current.set(id, handle);
  }, []);

  useEffect(() => {
    const map = timers.current;
    return () => {
      for (const handle of map.values()) clearTimeout(handle);
      map.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              'toast-in pointer-events-auto px-4 py-3 rounded-xl shadow-card border bg-cream-50 flex items-center gap-3 min-w-[260px]',
              t.tone === 'err' ? 'border-red-200' : 'border-cream-200',
            )}
          >
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                t.tone === 'err' ? 'bg-red-500' : 'bg-emerald-500',
              )}
            />
            <span className="text-sm text-ink-650">{t.msg}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastFn {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}
