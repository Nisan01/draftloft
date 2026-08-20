import type { TextareaHTMLAttributes } from "react";

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`min-h-28 rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-3 text-sm ${className}`}
      {...props}
    />
  );
}
