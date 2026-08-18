/**
 * -------------------------------------------------------
 * Component Name : SectionTitle
 * Description    : Standard card header row used across the
 *                   dashboard panels: a bold title on the
 *                   left with an optional trailing action
 *                   (link, dropdown, info icon) on the right.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { ReactNode } from "react";

interface SectionTitleProps {
  title: string;
  icon?: ReactNode;
  action?: ReactNode;
}

function SectionTitle({ title, icon, action }: SectionTitleProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-1.5">
        <h2 className="text-[15px] font-semibold text-text">{title}</h2>
        {icon}
      </div>
      {action}
    </div>
  );
}

export default SectionTitle;
