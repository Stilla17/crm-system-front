import Image from "next/image";
import Link from "next/link";
import { useCurrentCompany } from "src/hooks/companies/useCurrentCompany";

export function SidebarBrand() {
  const { company, companyName } = useCurrentCompany();
  // "Hammasi" tanlanganda kompaniya yo'q, shuning uchun logo ham chiqmaydi.
  const companyLogo = company?.logo || null;

  return (
    <Link
      href="/"
      aria-label="Book.uz bosh sahifasi"
      className="inline-flex w-fit max-w-full items-center gap-2.5 text-[16px] font-bold tracking-[-0.02em] text-white focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
    >
      {companyLogo && (
        <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white p-1">
          <Image
            key={companyLogo}
            src={companyLogo}
            alt={companyName ? `${companyName} logotipi` : "Kompaniya logotipi"}
            width={36}
            height={36}
            className="size-full object-contain"
          />
        </span>
      )}
      <span className="min-w-0 truncate text-white">{companyName ?? ""}</span>
    </Link>
  );
}
