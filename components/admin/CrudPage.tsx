"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { AlertCircle, Download, Edit3, FileSpreadsheet, Loader2, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import * as XLSX from "xlsx";

type RecordItem = Record<string, unknown>;

export type SelectOption = { value: string; label: string };

export type ResourceField = {
  name: string;
  responseKey?: string;
  label: string;
  type?: "text" | "email" | "password" | "select" | "tel";
  required?: boolean;
  createOnly?: boolean;
  valueType?: "number";
  omitIfEmpty?: boolean;
  options?: SelectOption[];
  optionsEndpoint?: string;
  optionLabel?: (item: RecordItem) => string;
};

export type ResourceColumn = {
  label: string;
  value: (item: RecordItem) => string | number | null | undefined;
};

type CrudPageProps = {
  title: string;
  description: string;
  singular: string;
  endpoint: string;
  getById?: boolean;
  fields: ResourceField[];
  columns: ResourceColumn[];
};

const displayValue = (value: unknown) => (value === null || value === undefined || value === "" ? "—" : String(value));

export function CrudPage({ title, description, singular, endpoint, getById = false, fields, columns }: CrudPageProps) {
  const [items, setItems] = useState<RecordItem[]>([]);
  const [options, setOptions] = useState<Record<string, SelectOption[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [resource, ...optionResults] = await Promise.all([
        apiRequest<ApiResponse<RecordItem[]>>(endpoint),
        ...fields.filter((field) => field.optionsEndpoint).map((field) =>
          apiRequest<ApiResponse<RecordItem[]>>(field.optionsEndpoint as string)),
      ]);
      setItems(resource.data);
      const remoteFields = fields.filter((field) => field.optionsEndpoint);
      setOptions(Object.fromEntries(remoteFields.map((field, index) => [
        field.name,
        optionResults[index].data.map((item) => ({
          value: String(item.ID),
          label: field.optionLabel?.(item) ?? String(item.Name),
        })),
      ])));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Data tidak dapat dimuat.");
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, fields]);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initialLoad);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setNotice("");
    setIsFormOpen(true);
  };

  const openEdit = async (item: RecordItem) => {
    setError("");
    try {
      const detail = getById
        ? await apiRequest<ApiResponse<RecordItem>>(`${endpoint}/${item.ID}`)
        : { data: item };
      setEditing(detail.data);
      setNotice("");
      setIsFormOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Data ${singular.toLowerCase()} tidak dapat dimuat.`);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(
      fields
        .filter((field) => !editing || !field.createOnly)
        .flatMap((field) => {
          const value = formData.get(field.name);
          if (field.omitIfEmpty && value === "") return [];
          return [[field.name, field.valueType === "number" ? Number(value) : value]];
        }),
    );

    try {
      const id = editing?.ID;
      await apiRequest(`${endpoint}${id ? `/${id}` : ""}`, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });
      setNotice(`${singular} berhasil ${editing ? "diperbarui" : "ditambahkan"}.`);
      setIsFormOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Gagal menyimpan ${singular.toLowerCase()}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const remove = async (item: RecordItem) => {
    if (!window.confirm(`Hapus ${singular.toLowerCase()} ini? Tindakan ini tidak dapat dibatalkan.`)) return;
    setError("");
    setNotice("");
    try {
      await apiRequest(`${endpoint}/${item.ID}`, { method: "DELETE" });
      setNotice(`${singular} berhasil dihapus.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Gagal menghapus ${singular.toLowerCase()}.`);
    }
  };

  const downloadTemplate = () => {
    // Build header row from field names (API keys)
    const headers = fields.map((f) => f.name);
    // Build a sample row with descriptive placeholders
    const sampleRow = fields.reduce<Record<string, string>>((acc, f) => {
      if (f.type === "select" && (f.options ?? []).length > 0) {
        acc[f.name] = (f.options ?? [])[0]?.value ?? "";
      } else if (f.type === "password") {
        acc[f.name] = "password123";
      } else if (f.type === "email") {
        acc[f.name] = "contoh@email.com";
      } else if (f.valueType === "number") {
        acc[f.name] = "1";
      } else {
        acc[f.name] = `Contoh ${f.label}`;
      }
      return acc;
    }, {});

    const ws = XLSX.utils.json_to_sheet([sampleRow], { header: headers });
    // Style header row
    const range = XLSX.utils.decode_range(ws["!ref"] ?? "A1");
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cellAddr = XLSX.utils.encode_cell({ r: 0, c });
      if (ws[cellAddr]) {
        ws[cellAddr].s = { font: { bold: true }, fill: { fgColor: { rgb: "004CCD" } }, fontColor: { rgb: "FFFFFF" } };
      }
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, `template_${singular.toLowerCase().replace(/\s+/g, "_")}.xlsx`);
  };

  const importExcel = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setIsImporting(true);
    setError("");
    setNotice("");
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      if (!sheet) throw new Error("Sheet Excel tidak ditemukan.");
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      if (!rows.length) throw new Error("File Excel tidak memiliki data.");
      const allowed = new Set(fields.map((field) => field.name));
      let imported = 0;
      for (const [index, row] of rows.entries()) {
        const payload: Record<string, unknown> = {};
        for (const field of fields) {
          if (field.createOnly === false || !allowed.has(field.name)) continue;
          const raw = row[field.name] ?? row[field.label];
          if (field.omitIfEmpty && (raw === undefined || raw === "")) continue;
          payload[field.name] = field.valueType === "number" ? Number(raw) : String(raw ?? "");
        }
        await apiRequest(`${endpoint}`, { method: "POST", body: JSON.stringify(payload) }).catch((err) => {
          throw new Error(`Baris ${index + 2}: ${err instanceof Error ? err.message : "data tidak valid"}`);
        });
        imported += 1;
      }
      setNotice(`${imported} ${singular.toLowerCase()} berhasil diimpor dari Excel.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "File Excel gagal diimpor.");
    } finally {
      setIsImporting(false);
    }
  };

  const formFields = fields.filter((field) => !editing || !field.createOnly);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">{title}</h2>
          <p className="mt-1 text-sm text-[#475569]">{description}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            onClick={downloadTemplate}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600 px-4 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors"
            title="Unduh template Excel dengan kolom yang sesuai"
          >
            <Download className="h-4 w-4" /> Template Excel
          </button>
          <label className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#006ADB] px-4 py-2.5 text-sm font-semibold text-[#006ADB] hover:bg-[#EBF3FC] ${isImporting ? "pointer-events-none opacity-60" : ""}`}>
            {isImporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
            {isImporting ? "Mengimpor..." : "Import Excel"}
            <input type="file" accept=".xlsx,.xls" className="sr-only" onChange={(event) => void importExcel(event)} disabled={isImporting} />
          </label>
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#006ADB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0058B6]"><Plus className="h-4 w-4" /> Tambah {singular}</button>
        </div>
      </div>

      <p className="text-xs text-[#64748B]">
        💡 Gunakan tombol <strong>Template Excel</strong> untuk mengunduh template siap isi, lalu upload kembali dengan tombol <strong>Import Excel</strong>.
        Kolom yang diperlukan: <code className="rounded bg-[#F1F5F9] px-1 text-[#0F172A]">{fields.map((field) => field.name).join(", ")}</code>.
      </p>

      {error && <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="h-5 w-5 shrink-0" />{error}</div>}
      {notice && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</div>}

      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3 sm:px-6">
          <p className="text-sm font-medium text-[#475569]">{items.length} data tersedia</p>
          <button onClick={() => void load()} aria-label="Muat ulang data" className="rounded-md p-2 text-[#475569] hover:bg-[#F8FAFC]" disabled={isLoading}><RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} /></button>
        </div>
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[#006ADB]" /></div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#64748B]">Belum ada data. Tambahkan {singular.toLowerCase()} pertama Anda.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#64748B]"><tr>{columns.map((column) => <th key={column.label} className="px-4 py-3 font-semibold sm:px-6">{column.label}</th>)}<th className="px-4 py-3 text-right sm:px-6">Aksi</th></tr></thead>
              <tbody className="divide-y divide-[#E2E8F0]">{items.map((item) => <tr key={String(item.ID)} className="hover:bg-[#F8FAFC]"><>{columns.map((column) => <td key={column.label} className="whitespace-nowrap px-4 py-4 text-[#334155] sm:px-6">{displayValue(column.value(item))}</td>)}</><td className="px-4 py-3 sm:px-6"><div className="flex justify-end gap-1"><button onClick={() => void openEdit(item)} className="rounded-md p-2 text-[#006ADB] hover:bg-[#EBF3FC]" aria-label={`Ubah ${singular}`}><Edit3 className="h-4 w-4" /></button><button onClick={() => void remove(item)} className="rounded-md p-2 text-red-600 hover:bg-red-50" aria-label={`Hapus ${singular}`}><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>

      {isFormOpen && <div className="fixed inset-0 z-[60] flex items-end bg-[#0F172A]/50 p-0 sm:items-center sm:justify-center sm:p-4"><div className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-xl sm:rounded-2xl"><div className="sticky top-0 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-5 py-4"><h3 className="font-semibold text-[#0F172A]">{editing ? `Ubah ${singular}` : `Tambah ${singular}`}</h3><button onClick={() => setIsFormOpen(false)} className="rounded-md p-2 text-[#475569] hover:bg-[#F8FAFC]"><X className="h-5 w-5" /></button></div><form onSubmit={(event) => void submit(event)} className="space-y-4 p-5">{formFields.map((field) => { const key = field.responseKey ?? field.name; const initial = editing?.[key]; const fieldOptions = field.options ?? options[field.name] ?? []; return <label key={field.name} className="block text-sm font-medium text-[#334155]">{field.label}<span className="ml-1 text-red-600">{field.required ? "*" : ""}</span>{field.type === "select" ? <select name={field.name} defaultValue={initial === undefined || initial === null ? "" : String(initial)} required={field.required} className="mt-1.5 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 outline-none focus:border-[#006ADB] focus:ring-1 focus:ring-[#006ADB]"><option value="" disabled>Pilih {field.label.toLowerCase()}</option>{fieldOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <input name={field.name} type={field.type ?? "text"} defaultValue={initial === undefined || field.type === "password" ? "" : String(initial)} required={field.required} className="mt-1.5 block w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 outline-none focus:border-[#006ADB] focus:ring-1 focus:ring-[#006ADB]" />}</label>})}<div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => setIsFormOpen(false)} className="rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm font-semibold text-[#475569]">Batal</button><button disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#006ADB] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}Simpan</button></div></form></div></div>}
    </section>
  );
}
