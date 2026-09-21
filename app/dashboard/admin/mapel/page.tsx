"use client";

import { CrudPage } from "@/components/admin/CrudPage";

export default function SubjectsPage() {
  return <CrudPage title="Mata Pelajaran" description="Kelola seluruh mata pelajaran yang tersedia." singular="Mata Pelajaran" endpoint="/admin/subjects" getById fields={[{ name: "code", responseKey: "Code", label: "Kode Mata Pelajaran", required: true }, { name: "name", responseKey: "Name", label: "Nama Mata Pelajaran", required: true }]} columns={[{ label: "Kode", value: (item) => item.Code as string }, { label: "Mata Pelajaran", value: (item) => item.Name as string }]} />;
}
