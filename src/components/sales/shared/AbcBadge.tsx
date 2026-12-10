import type { AbcGroupCode } from "src/types/moysklad.type";
import { ABC_COLORS } from "./sales-constants";

/** ABC toifa belgisi: rangli nuqta va harf. */
export function AbcBadge({ code }: { code: AbcGroupCode }) {
  const colors = ABC_COLORS[code];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${colors.badge}`}
      title={`${code} toifa`}
    >
      <span
        className={`size-1.5 rounded-full ${colors.dot}`}
        aria-hidden="true"
      />
      {code}
    </span>
  );
}
