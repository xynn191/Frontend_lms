"use client";

import { CrudPage } from "@/components/admin/CrudPage";

export default function SuperadminCurriculumPage() {
  return (
    <CrudPage
      title="Manajemen Kurikulum"
      description="Kelola akun tim kurikulum sekolah."
      singular="Tim Kurikulum"
      endpoint="/admin/curriculums"
      fields={[
        { name: "email", responseKey: "User.Email", label: "Email", type: "email", required: true },
        { name: "password", label: "Password", type: "password", required: true, createOnly: true },
        { name: "nip", responseKey: "NIP", label: "NIP" },
        { name: "name", responseKey: "Name", label: "Nama Lengkap", required: true },
        { name: "phone_number", responseKey: "PhoneNumber", label: "Nomor Telepon", type: "tel" },
      ]}
      columns={[
        { label: "NIP", value: (item) => item.NIP as string },
        { label: "Nama", value: (item) => item.Name as string },
        { label: "Email", value: (item) => (item.User as { Email?: string } | undefined)?.Email },
        { label: "Telepon", value: (item) => item.PhoneNumber as string },
      ]}
    />
  );
}
