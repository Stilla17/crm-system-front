import { RefreshCw } from "lucide-react";

import { useHasPermission } from "src/hooks/useHasPermission";
import { cn } from "src/lib/utils";
import { LEVELS, ROOM_LABEL, racks } from "src/lib/warehouse-layout";
import type { WarehouseSnapshot } from "src/types/warehouse.type";
import { SECTION_COUNT, numberFormatter } from "../sklad-helpers";
import { SupplyModal } from "../supply/SupplyModal";

type SkladSidebarHeaderProps = {
  data: WarehouseSnapshot | undefined;
  isFetching: boolean;
  onRefresh: () => void;
};

/** Ombor nomi, xona o'lchami, yangilash tugmasi va umumiy sonlar. */
export function SkladSidebarHeader({
  data,
  isFetching,
  onRefresh,
}: SkladSidebarHeaderProps) {
  const canReceive = useHasPermission("books.create");

  return (
    <>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-[17px] font-semibold text-[#101318]">
            {data?.store.name ?? "Ombor"}
          </h2>
          <p className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[12px] text-[#68717e]">
            <span>{ROOM_LABEL}</span>
            <span>{racks.length} stilaj</span>
            <span>
              {SECTION_COUNT} seksiya × {LEVELS} polka
            </span>
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          {canReceive && <SupplyModal storeName={data?.store.name} />}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            aria-label="MoySklad’dan yangilash"
            title="MoySklad’dan yangilash"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#dfe2e7] text-[#586273] transition-colors hover:bg-[#f4f5f7] disabled:opacity-60"
          >
            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
          </button>
        </div>
      </header>

      {data && (
        <dl className="grid grid-cols-2 gap-2">
          <Stat label="Kitob turi" value={data.totalProducts} />
          <Stat label="Jami dona" value={data.totalQuantity} />
        </dl>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[10px] bg-[#f4f5f7] px-3 py-2">
      <dt className="text-[11px] uppercase tracking-[0.06em] text-[#68717e]">
        {label}
      </dt>
      <dd className="mt-0.5 text-[18px] font-semibold tabular-nums text-[#101318]">
        {numberFormatter.format(value)}
      </dd>
    </div>
  );
}
