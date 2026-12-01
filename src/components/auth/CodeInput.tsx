import { useRef, useEffect } from 'react';

interface CodeInputProps {
  length: number;
  value: string;
  onChange: (value: string) => void;
  masked?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
}

/** A row of single-digit boxes that behaves like one input, for OTP and MPIN entry. */
export function CodeInput({ length, value, onChange, masked, autoFocus, disabled }: CodeInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);

  const digits = Array.from({ length }, (_, i) => value[i] ?? '');

  const setDigit = (index: number, digit: string) => {
    const clean = digit.replace(/\D/g, '').slice(-1);
    const next = digits.slice();
    next[index] = clean;
    const joined = next.join('').slice(0, length);
    onChange(joined);
    if (clean && index < length - 1) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    onChange(pasted);
    refs.current[Math.min(pasted.length, length - 1)]?.focus();
  };

  return (
    <div className="flex justify-center gap-2.5" onPaste={handlePaste}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type={masked ? 'password' : 'text'}
          inputMode="numeric"
          maxLength={1}
          value={d}
          disabled={disabled}
          onChange={(e) => setDigit(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="mpin-box rounded-lg border-2 border-line bg-card text-center text-xl font-semibold text-ink outline-none transition focus:border-brass disabled:opacity-50"
        />
      ))}
    </div>
  );
}
