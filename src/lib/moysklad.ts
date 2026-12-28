import type {
  MoyskladBranch,
  MoyskladSalesType,
} from "src/types/moysklad.type";

/**
 * Jadval va jami ko'rsatkichlar uchun qatorlar. "Hammasi" (kompaniya
 * tanlanmagan) holatda faqat firmalar olinadi: firma qatori o'z filiallarini
 * allaqachon o'z ichiga oladi, filiallarni ham qo'shish ikki marta sanaydi.
 */
export function getVisibleBranches<
  T extends Pick<MoyskladBranch, "entityType">,
>(branches: T[], companyId?: string | null): T[] {
  return companyId
    ? branches
    : branches.filter((branch) => branch.entityType === "organization");
}

/**
 * Kompaniya tanlanganda firmaning o'z qatori filiallardan ajratiladi: u alohida
 * ko'rsatiladi va jami summaga qo'shilmaydi. Filiali yo'q kompaniyada (masalan,
 * nashriyot) va "Hammasi" holatida firmalar asosiy qatorlar bo'lib qoladi.
 */
export function splitVisibleBranches<
  T extends Pick<MoyskladBranch, "entityType">,
>(branches: T[], companyId?: string | null): { separate: T[]; main: T[] } {
  const visible = getVisibleBranches(branches, companyId);
  const main = visible.filter((branch) => branch.entityType !== "organization");

  if (!companyId || main.length === 0) return { separate: [], main: visible };

  return {
    separate: visible.filter((branch) => branch.entityType === "organization"),
    main,
  };
}

export function getMoyskladSalesType(value: string | null): MoyskladSalesType {
  if (value === "shipment" || value === "retail") {
    return value;
  }

  return "all";
}
