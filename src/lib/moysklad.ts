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

export function getMoyskladSalesType(value: string | null): MoyskladSalesType {
  if (value === "shipment" || value === "retail") {
    return value;
  }

  return "all";
}
