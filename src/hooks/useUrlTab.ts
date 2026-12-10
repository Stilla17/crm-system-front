"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/**
 * Tanlangan tabni URL'dagi `?tab=` parametrida saqlaydi, shunda sahifa
 * yangilanganda yoki havola ulashilganda o'sha tab ochiq qoladi.
 * Standart tab URL'ga yozilmaydi.
 */
export function useUrlTab<T extends string>(
  tabs: readonly T[],
  defaultTab: T,
  paramName = "tab",
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const value = searchParams.get(paramName);
  const activeTab = tabs.includes(value as T) ? (value as T) : defaultTab;

  const setActiveTab = useCallback(
    (tab: T) => {
      const params = new URLSearchParams(searchParams.toString());
      if (tab === defaultTab) params.delete(paramName);
      else params.set(paramName, tab);

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [defaultTab, paramName, pathname, router, searchParams],
  );

  return [activeTab, setActiveTab] as const;
}
