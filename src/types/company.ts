export type CompanyOverviewContent = {
  title: string;
  description: string;
};

type CompanyStatus = "active" | "archived";
type UserRole = "super_admin" | "admin";

export type CompanyType = (typeof COMPANY_TYPES)[number]["value"];
export type Company = {
  id: string;
  admin?: Admin | null;
  companyName: string;
  brandColor: string;
  /** Logo havolasi (Cloudinary); bo'sh bo'lsa logo yo'q. Formada yangi rasm data URL bo'lib yuboriladi. */
  logo?: string;
  moyskladOrganizationIds: string[];
  slug: string;
  type: CompanyType;
  status: CompanyStatus;
};

export type Admin = {
  id: string;
  middleName: string;
  name: string;
  phone: string;
  roleId?: string;
  roleName?: string;
};

export const COMPANY_TYPES = [
  { value: "bookstore", label: "Kitob do‘koni" },
  { value: "publisher", label: "Nashriyot" },
] as const;

export type CompanyFormValues = {
  companyName: string;
  type: CompanyType;
  brandColor: string;
  logo?: string;
  moyskladOrganizationIds: string[];
};

export interface Props {
  company: Company;
  open: boolean;
  onClose: () => void;
}

export type CompanyFormProps = {
  defaultValues?: CompanyFormValues;
  isSubmitting?: boolean;
  submitLabel: string;
  onSubmit: (values: CompanyFormValues) => void;
};

export type CompanyOption = {
  id: string;
  label: string;
  brandColor?: string;
  status?: "active" | "archived";
};

export type CompanyFilterProps = {
  companies: CompanyOption[];
  value: string;
  onChange: (companyId: string) => void;
  onEdit: (companyId: string) => void;
};
