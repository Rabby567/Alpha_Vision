/**
 * -------------------------------------------------------
 * Component Name : Button
 * Description    : Reusable button component supporting a
 *                   primary (filled) and ghost (outline)
 *                   visual variant.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "ghost";
}

function Button({ children, variant = "primary", className = "", ...rest }: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium px-4 py-2 transition-colors duration-150";

  const variantStyles =
    variant === "primary"
      ? "bg-primary text-white hover:bg-blue-600"
      : "bg-transparent text-text border border-border hover:bg-white/5";

  return (
    <button className={`${baseStyles} ${variantStyles} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export default Button;
