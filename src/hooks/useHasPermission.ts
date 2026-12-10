import { useAuthProfile } from "src/hooks/users/useAuthProfile";

/**
 * Foydalanuvchida berilgan ruxsat bormi (backend PermissionsGuard bilan bir
 * xil: super admin hamma narsaga ruxsatli). Faqat tugmalarni yashirish
 * uchun — haqiqiy tekshiruv backendda.
 */
export const useHasPermission = (permission: string) => {
  const { data: profile } = useAuthProfile();

  if (!profile) return false;
  if (profile.roleScope === "system" && profile.companyId === null) return true;
  return profile.permissions.includes(permission);
};
