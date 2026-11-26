"use client";

import { CrudPage } from "@/components/admin/CrudPage";

export default function SuperadminPrincipalsPage() {
  return (
    <CrudPage
      title="Manajemen Kepala Sekolah"
      description="Kelola akun pimpinan dan kepala sekolah."
      singular="Kepala Sekolah"
      endpoint="/admin/principals"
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
