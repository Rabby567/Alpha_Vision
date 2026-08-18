/**
 * -------------------------------------------------------
 * Component Name : SearchInput
 * Description    : Global search field shown in the header,
 *                   including a search icon and a "Ctrl + K"
 *                   keyboard shortcut hint pinned to the right.
 * Author         : AlphaVision Team
 * -------------------------------------------------------
 */
import { Search } from "lucide-react";

interface SearchInputProps {
  placeholder?: string;
}

function SearchInput({ placeholder = "Search anything..." }: SearchInputProps) {
  return (
    <div className="relative w-full max-w-[420px]">
      {/* ======================================
          Search Icon
      ====================================== */}
      <Search
        size={16}
        strokeWidth={2}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
      />

      {/* ======================================
          Input Field
      ====================================== */}
      <input
        type="text"
        placeholder={placeholder}
        className="w-full bg-background border border-border rounded-lg py-2 pl-9 pr-16 text-sm text-text placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
      />

      {/* ======================================
          Keyboard Shortcut Hint
      ====================================== */}
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted border border-border rounded px-1.5 py-0.5">
        Ctrl + K
      </span>
    </div>
  );
}

export default SearchInput;
