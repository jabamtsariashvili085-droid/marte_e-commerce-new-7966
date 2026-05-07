import { useEffect, useRef, useCallback } from 'react';

interface Options {
  onScan: (code: string) => void;
  enabled?: boolean;
  // USB scanners type chars very fast (< 50ms between keys), then send Enter
  minLength?: number;
  maxGap?: number; // ms between keystrokes — USB scanners are ~5-20ms
}

/**
 * Detects USB/Bluetooth barcode scanner input anywhere on the page.
 * Scanners send rapid keystrokes (< 50ms gap) then Enter.
 * Keyboard typing is ~150-300ms gap — ignored.
 */
export function useBarcodeInput({
  onScan,
  enabled = true,
  minLength = 4,
  maxGap = 80,
}: Options) {
  const bufferRef = useRef<string>('');
  const lastKeyTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    const code = bufferRef.current.trim();
    bufferRef.current = '';
    if (code.length >= minLength) {
      onScan(code);
    }
  }, [onScan, minLength]);

  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea (except the dedicated barcode input)
      const tag = (e.target as HTMLElement)?.tagName;
      const isBarcodeInput = (e.target as HTMLElement)?.getAttribute('data-barcode-input');
      if (!isBarcodeInput && (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT')) return;

      const now = Date.now();
      const gap = now - lastKeyTimeRef.current;
      lastKeyTimeRef.current = now;

      // If gap too large — not a scanner (human typing) — reset buffer
      if (bufferRef.current.length > 0 && gap > maxGap) {
        bufferRef.current = '';
      }

      if (e.key === 'Enter') {
        if (timerRef.current) clearTimeout(timerRef.current);
        flush();
        return;
      }

      // Only accumulate printable characters
      if (e.key.length === 1) {
        bufferRef.current += e.key;

        // Safety flush after 100ms silence (in case no Enter comes)
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
          if (bufferRef.current.length >= minLength) flush();
          else bufferRef.current = '';
        }, 200);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enabled, maxGap, minLength, flush]);
}
