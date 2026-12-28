"use client";

import { useSearchParams } from "next/navigation";
import { useAuthProfile } from "../users/useAuthProfile";

/**
 * Sotuv so'rovlari uchun kompaniya.
 * - Kompaniya xodimi: har doim o'z kompaniyasi (backend ham shuni majburlaydi,
 *   boshqa companyId so'ralsa 403 qaytaradi).
 * - Super Admin: URL'dagi `companyId`, bo'lmasa — "Hammasi" (undefined).
 *
 * `isReady` profil yuklanguncha false: aks holda kompaniya xodimi uchun
 * avval "Hammasi" so'rovi ketib, jadval bir lahza noto'g'ri ko'rinardi.
 */
export const useSalesCompanyId = () => {
  const searchParams = useSearchParams();
  const { data: profile, isPending } = useAuthProfile();
  const companyIdFromQuery = searchParams.get("companyId") ?? undefined;

  const companyId =
    profile?.roleScope === "company"
      ? (profile.companyId ?? undefined)
      : companyIdFromQuery;

  return { companyId, isReady: !isPending };
};
