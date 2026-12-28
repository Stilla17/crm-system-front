import type { SidebarFooterInfo, SidebarSection } from "src/types/sidebar";

export const sidebarSections: SidebarSection[] = [
  {
    items: [
      { label: "Analitika", href: "/analitika" },
      { label: "Umumiy", href: "/" },
    ],
  },
  {
    items: [{ label: "Raxbar", href: "/owner", superAdminOnly: true }],
  },
  {
    label: "Bo‘limlar",
    items: [
      { label: "Sotuv", href: "/sales" },
      { label: "Marketing", href: "/marketing" },
      { label: "Moliya", href: "/finance" },
      { label: "Ta’minot", href: "/supply" },
      { label: "HR", href: "/hr" },
      { label: "IT", href: "/it" },
      { label: "Hududlar", href: "/regions" },
    ],
  },
  {
    label: "Sklad",
    items: [{ label: "3D ombor", href: "/sklad" }],
  },
  {
    label: "Ish",
    items: [
      { label: "Ma’lumot kiritish", href: "/data-entry" },
      { label: "Topshiriq", href: "/tasks" },
      { label: "Lug‘at", href: "/dictionary" },
    ],
  },
];

export const sidebarFooterInfo: SidebarFooterInfo = {
  date: "05.09.2026",
  sources: ["MoySklad", "CRM", "filial hisobotlari"],
};
