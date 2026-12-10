import { cn } from "src/lib/utils";
import type { ViewMode } from "./scene-types";

const VIEW_MODES: ReadonlyArray<readonly [ViewMode, string]> = [
  ["3d", "3D"],
  ["plan", "Reja"],
];

/** 3D / Reja (tepadan) ko'rinish almashtirgichi. */
export function ViewModeToggle({
  mode,
  onChange,
}: {
  mode: ViewMode;
  onChange: (mode: ViewMode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Ko‘rinish"
      className="absolute right-3 top-3 flex gap-0.5 rounded-[10px] border border-[#dfe2e7] bg-white p-1"
    >
      {VIEW_MODES.map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          onClick={() => onChange(id)}
          className={cn(
            "rounded-[7px] px-3.5 py-1.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ef5a29]",
            mode === id ? "bg-[#fff0ea] text-[#c8471d]" : "text-[#586273] hover:bg-[#f4f5f7]",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
