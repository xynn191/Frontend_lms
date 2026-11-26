"use client";

import { CrudPage } from "@/components/admin/CrudPage";

export default function SuperadminStudentsPage() {
  return (
    <CrudPage
      title="Manajemen Siswa"
      description="Kelola akun dan data seluruh siswa dalam sistem sekolah."
      singular="Siswa"
      endpoint="/admin/students"
      fields={[
        { name: "email", responseKey: "User.Email", label: "Email", type: "email", required: true },
        { name: "password", label: "Password", type: "password", required: true, createOnly: true },
        { name: "nisn", responseKey: "NISN", label: "NISN", required: true },
        { name: "name", responseKey: "Name", label: "Nama Lengkap", required: true },
        {
          name: "gender",
          responseKey: "Gender",
          label: "Jenis Kelamin",
          type: "select",
          required: true,
          options: [
            { value: "L", label: "Laki-laki" },
            { value: "P", label: "Perempuan" },
          ],
        },
        {
          name: "class_id",
          responseKey: "ClassID",
          label: "Kelas",
          type: "select",
          required: true,
          valueType: "number",
          optionsEndpoint: "/admin/classes",
          optionLabel: (item) => String(item.Name),
        },
      ]}
      columns={[
        { label: "NISN", value: (item) => item.NISN as string },
        { label: "Nama", value: (item) => item.Name as string },
        { label: "Kelas", value: (item) => (item.Class as { Name?: string } | undefined)?.Name },
        { label: "Email", value: (item) => (item.User as { Email?: string } | undefined)?.Email },
        { label: "Gender", value: (item) => (item.Gender === "L" ? "Laki-laki" : "Perempuan") },
      ]}
      filters={[
        {
          name: "class_id",
          label: "Kelas",
          optionsEndpoint: "/admin/classes",
          optionLabel: (item) => String(item.Name),
          filterFn: (item, val) =>
            String(item.ClassID) === val ||
            String((item.Class as { ID?: number } | undefined)?.ID) === val,
        },
        {
          name: "gender",
          label: "Gender",
          options: [
            { value: "L", label: "Laki-laki" },
            { value: "P", label: "Perempuan" },
          ],
        },
      ]}
    />
  );
}
