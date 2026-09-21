"use client";

import { CrudPage } from "@/components/admin/CrudPage";

export default function ClassesPage() {
  return <CrudPage title="Kelas" description="Atur kelas, tingkat, jurusan, dan wali kelas." singular="Kelas" endpoint="/admin/classes" getById fields={[{ name: "name", responseKey: "Name", label: "Nama Kelas", required: true }, { name: "grade_level", responseKey: "GradeLevel", label: "Tingkat", type: "select", required: true, options: [{ value: "X", label: "X" }, { value: "XI", label: "XI" }, { value: "XII", label: "XII" }] }, { name: "major_id", responseKey: "MajorID", label: "Jurusan", type: "select", required: true, valueType: "number", optionsEndpoint: "/admin/majors", optionLabel: (item) => `${item.Code} — ${item.Name}` }, { name: "homeroom_teacher_id", responseKey: "HomeroomTeacherID", label: "Wali Kelas", type: "select", valueType: "number", omitIfEmpty: true, optionsEndpoint: "/admin/teachers", optionLabel: (item) => String(item.Name) }]} columns={[{ label: "Kelas", value: (item) => item.Name as string }, { label: "Tingkat", value: (item) => item.GradeLevel as string }, { label: "Jurusan", value: (item) => (item.Major as { Name?: string } | undefined)?.Name }, { label: "Wali Kelas", value: (item) => (item.HomeroomTeacher as { Name?: string } | undefined)?.Name }]} />;
}
