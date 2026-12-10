"use client";

import type { CompanyFormValues, Props } from "src/types/company";
import CustomModal from "../header/CustomModal";
import CompanyForm from "./CompanyForm";
import { useUpdateCompany } from "src/hooks/companies/useUpdateCompany";

const CompanyEditModal = ({ company, open, onClose }: Props) => {
  const { mutate: updateCompany, isPending } = useUpdateCompany();
  const handleSubmit = (values: CompanyFormValues) => {
    updateCompany(
      {
        id: company.id,
        data: values,
      },
      {
        onSuccess: onClose,
      },
    );
  };
  return (
    <CustomModal
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      title="Kompaniyani tahrirlash"
      description="Kompaniya ma’lumotlarini o‘zgartiring"
    >
      <CompanyForm
        defaultValues={{
          companyName: company.companyName,
          type: company.type,
          brandColor: company.brandColor,
          logo: company.logo ?? "",
          moyskladOrganizationIds: company.moyskladOrganizationIds ?? [],
        }}
        isSubmitting={isPending}
        submitLabel="Saqlash"
        onSubmit={handleSubmit}
      />
    </CustomModal>
  );
};

export default CompanyEditModal;
