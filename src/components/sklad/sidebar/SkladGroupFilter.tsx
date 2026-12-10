import { cn } from "src/lib/utils";
import type { BookGroup } from "../sklad-helpers";

type SkladGroupFilterProps = {
  groups: BookGroup[];
  totalCount: number;
  activeGroup: string | null;
  /** null — barcha guruhlar. */
  onSelect: (groupName: string | null) => void;
};

/** Guruh (nashriyot) bo'yicha filtr. */
export function SkladGroupFilter({
  groups,
  totalCount,
  activeGroup,
  onSelect,
}: SkladGroupFilterProps) {
  return (
    <section aria-label="Guruhlar" className="flex shrink-0 flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#68717e]">
          Guruhlar
        </h3>
        <span className="text-[12px] tabular-nums text-[#68717e]">
          {groups.length} ta
        </span>
      </div>
      <div className="flex max-h-34.5 flex-col gap-0.5 overflow-auto rounded-[10px] border border-[#dfe2e7] p-1">
        <GroupButton
          label="Barcha guruhlar"
          count={totalCount}
          active={activeGroup === null}
          onClick={() => onSelect(null)}
        />
        {groups.map((group) => (
          <GroupButton
            key={group.name}
            label={group.name}
            count={group.count}
            active={activeGroup === group.name}
            onClick={() => onSelect(group.name)}
          />
        ))}
      </div>
    </section>
  );
}

function GroupButton({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex min-h-8 items-center justify-between gap-2.5 rounded-[7px] px-2.5 py-1.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ef5a29]",
        active
          ? "bg-[#fff0ea] font-semibold text-[#c8471d]"
          : "text-[#29313c] hover:bg-[#f4f5f7]",
      )}
    >
      <span className="truncate">{label}</span>
      <span className="shrink-0 text-[12px] tabular-nums text-[#68717e]">
        {count}
      </span>
    </button>
  );
}
