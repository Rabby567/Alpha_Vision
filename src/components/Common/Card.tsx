/**
 * -------------------------------------------------------
 * Component Name : Card
 * Description    : Reusable dark surface container used
 *                   across the dashboard for stat tiles,
 *                   charts and list panels. Provides the
 *                   standard rounded corner, border and
 *                   soft shadow treatment.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

function Card({ children, className = "", noPadding = false }: CardProps) {
  return (
    <div
      className={`bg-card border border-border rounded-card shadow-soft ${
        noPadding ? "" : "p-5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default Card;
