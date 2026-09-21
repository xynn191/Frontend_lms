"use client";

import { CrudPage } from "@/components/admin/CrudPage";

export default function MajorsPage() {
  return <CrudPage title="Jurusan" description="Kelola program keahlian sekolah." singular="Jurusan" endpoint="/admin/majors" getById fields={[{ name: "code", responseKey: "Code", label: "Kode Jurusan", required: true }, { name: "name", responseKey: "Name", label: "Nama Jurusan", required: true }]} columns={[{ label: "Kode", value: (item) => item.Code as string }, { label: "Nama Jurusan", value: (item) => item.Name as string }]} />;
}
