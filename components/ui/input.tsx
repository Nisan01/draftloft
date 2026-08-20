import type { InputHTMLAttributes } from "react";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`min-h-11 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] px-3 text-sm ${className}`}
      {...props}
    />
  );
}
