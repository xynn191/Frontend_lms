"use client";

import { CrudPage } from "@/components/admin/CrudPage";

export default function SuperadminAdminsPage() {
  return (
    <CrudPage
      title="Manajemen Administrator"
      description="Tambah, ubah, dan kelola akun administrator sekolah (khusus Superadmin)."
      singular="Administrator"
      endpoint="/superadmin/admins"
      fields={[
        { name: "email", responseKey: "User.Email", label: "Email", type: "email", required: true },
        { name: "password", label: "Password", type: "password", required: true, createOnly: true },
        { name: "name", responseKey: "Name", label: "Nama Lengkap", required: true },
        { name: "phone_number", responseKey: "PhoneNumber", label: "Nomor Telepon" },
      ]}
      columns={[
        { label: "Nama", value: (item) => item.Name as string },
        { label: "Email", value: (item) => (item.User as { Email?: string } | undefined)?.Email },
        { label: "No. Telepon", value: (item) => (item.PhoneNumber as string) || "-" },
      ]}
    />
  );
}
