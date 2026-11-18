"use client";

import { CrudPage } from "@/components/admin/CrudPage";

export default function ClassSubjectsPage() {
  return (
    <CrudPage
      title="Penugasan Guru"
      description="Tetapkan guru pengampu untuk setiap kombinasi kelas dan mata pelajaran."
      singular="Penugasan"
      endpoint="/admin/class-subjects"
      getById
      fields={[
        {
          name: "class_id",
          responseKey: "ClassID",
          label: "Kelas",
          type: "select",
          required: true,
          valueType: "number",
          optionsEndpoint: "/admin/classes",
          optionLabel: (item) => `${item.Name} (${(item.Major as { Code?: string })?.Code || ""})`,
        },
        {
          name: "subject_id",
          responseKey: "SubjectID",
          label: "Mata Pelajaran",
          type: "select",
          required: true,
          valueType: "number",
          optionsEndpoint: "/admin/subjects",
          optionLabel: (item) => `${item.Code} - ${item.Name}`,
        },
        {
          name: "teacher_id",
          responseKey: "TeacherID",
          label: "Guru Pengampu",
          type: "select",
          required: true,
          valueType: "number",
          optionsEndpoint: "/admin/teachers",
          optionLabel: (item) => `${item.Name} ${item.NIP ? `(NIP: ${item.NIP})` : ""}`,
        },
      ]}
      columns={[
        {
          label: "Kelas",
          value: (item) => (item.Class ? (item.Class as { Name: string }).Name : "—"),
        },
        {
          label: "Mata Pelajaran",
          value: (item) =>
            item.Subject
              ? `${(item.Subject as { Code: string; Name: string }).Code} - ${(item.Subject as { Name: string }).Name}`
              : "—",
        },
        {
          label: "Guru Pengampu",
          value: (item) => (item.Teacher ? (item.Teacher as { Name: string }).Name : "—"),
        },
      ]}
    />
  );
}
