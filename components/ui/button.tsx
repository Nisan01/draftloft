import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const variantClass = variant === "primary" ? "button-primary" : "button-secondary";
  return <button className={`${variantClass} ${className}`} {...props} />;
}
