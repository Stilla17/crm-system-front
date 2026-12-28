import type { PageHeaderMap } from "src/types/page-header"

export const pageHeaders = {
  "/": {
    title: "Umumiy",
    description: "Kompaniyaning bugungi holati. Raqamlar MoySklad, kassa va filial hisobotlaridan.",
  },
  "/owner": {
    title: "Rahbarlar",
    description: "Kompaniyalarga rahbar tayinlash va ularning boshqaruv holatini kuzatish.",
  },
  "/sales": {
    title: "Sotuv",
    description: "Savdo natijalari, buyurtmalar va reja bajarilishi.",
  },
  "/marketing": {
    title: "Marketing",
    description: "Marketing kanallari, xarajatlar va ularning samaradorligi.",
  },
  "/finance": {
    title: "Moliya",
    description: "Kirim-chiqim, foyda va kompaniyaning moliyaviy holati.",
  },
  "/supply": {
    title: "Ta’minot",
    description: "Ombor qoldiqlari, xaridlar va yetkazib berish holati.",
  },
  "/hr": {
    title: "Kadrlar",
    description: "Kim qayerda ishlaydi, nima qiladi va rejasi qancha.",
  },
  "/profile": {
    title: "Mening profilim",
    description: "Shaxsiy ma’lumotlar, davomat va ish haqi ko‘rsatkichlari.",
  },
  "/it": {
    title: "IT",
    description: "Tizimlar, texnik vazifalar va xizmatlar holati.",
  },
  "/sklad": {
    title: "Sklad",
    description: "Ombordagi kitoblar qoldig‘i va ularning stilaj, seksiya, polkadagi joyi (MoySklad).",
  },
  "/regions": {
    title: "Hududlar",
    description: "Filiallar va hududlar kesimidagi asosiy ko‘rsatkichlar.",
  },
  "/analitika": {
    title: "Analitika",
    description: "Kompaniya ko‘rsatkichlari tahlili.",
  },
} satisfies PageHeaderMap

export function getPageHeader(pathname: string) {
  const route = Object.keys(pageHeaders)
    .filter((item) => item !== "/")
    .find((item) => pathname === item || pathname.startsWith(`${item}/`))

  return pageHeaders[route as keyof typeof pageHeaders] ?? pageHeaders["/"]
}
