"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { AlertCircle, Edit3, FileSpreadsheet, Loader2, Plus, RefreshCw, Trash2, X } from "lucide-react";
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
          <label className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#004CCD] px-4 py-2.5 text-sm font-semibold text-[#004CCD] hover:bg-[#EEF4FF] ${isImporting ? "pointer-events-none opacity-60" : ""}`}>
            {isImporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileSpreadsheet className="h-4 w-4" />}
            {isImporting ? "Mengimpor..." : "Import Excel"}
            <input type="file" accept=".xlsx,.xls" className="sr-only" onChange={(event) => void importExcel(event)} disabled={isImporting} />
          </label>
          <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#004CCD] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#003AA3]"><Plus className="h-4 w-4" /> Tambah {singular}</button>
        </div>
      </div>

      <p className="text-xs text-[#64748B]">Kolom Excel harus memakai nama field API: {fields.map((field) => field.name).join(", ")}.</p>

      {error && <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"><AlertCircle className="h-5 w-5 shrink-0" />{error}</div>}
      {notice && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</div>}

      <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3 sm:px-6">
          <p className="text-sm font-medium text-[#475569]">{items.length} data tersedia</p>
          <button onClick={() => void load()} aria-label="Muat ulang data" className="rounded-md p-2 text-[#475569] hover:bg-[#F8FAFC]" disabled={isLoading}><RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} /></button>
        </div>
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="h-6 w-6 animate-spin text-[#004CCD]" /></div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#64748B]">Belum ada data. Tambahkan {singular.toLowerCase()} pertama Anda.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs uppercase tracking-wide text-[#64748B]"><tr>{columns.map((column) => <th key={column.label} className="px-4 py-3 font-semibold sm:px-6">{column.label}</th>)}<th className="px-4 py-3 text-right sm:px-6">Aksi</th></tr></thead>
              <tbody className="divide-y divide-[#E2E8F0]">{items.map((item) => <tr key={String(item.ID)} className="hover:bg-[#F8FAFC]"><>{columns.map((column) => <td key={column.label} className="whitespace-nowrap px-4 py-4 text-[#334155] sm:px-6">{displayValue(column.value(item))}</td>)}</><td className="px-4 py-3 sm:px-6"><div className="flex justify-end gap-1"><button onClick={() => void openEdit(item)} className="rounded-md p-2 text-[#004CCD] hover:bg-[#EEF4FF]" aria-label={`Ubah ${singular}`}><Edit3 className="h-4 w-4" /></button><button onClick={() => void remove(item)} className="rounded-md p-2 text-red-600 hover:bg-red-50" aria-label={`Hapus ${singular}`}><Trash2 className="h-4 w-4" /></button></div></td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>

      {isFormOpen && <div className="fixed inset-0 z-[60] flex items-end bg-[#0F172A]/50 p-0 sm:items-center sm:justify-center sm:p-4"><div className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-w-xl sm:rounded-2xl"><div className="sticky top-0 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-5 py-4"><h3 className="font-semibold text-[#0F172A]">{editing ? `Ubah ${singular}` : `Tambah ${singular}`}</h3><button onClick={() => setIsFormOpen(false)} className="rounded-md p-2 text-[#475569] hover:bg-[#F8FAFC]"><X className="h-5 w-5" /></button></div><form onSubmit={(event) => void submit(event)} className="space-y-4 p-5">{formFields.map((field) => { const key = field.responseKey ?? field.name; const initial = editing?.[key]; const fieldOptions = field.options ?? options[field.name] ?? []; return <label key={field.name} className="block text-sm font-medium text-[#334155]">{field.label}<span className="ml-1 text-red-600">{field.required ? "*" : ""}</span>{field.type === "select" ? <select name={field.name} defaultValue={initial === undefined || initial === null ? "" : String(initial)} required={field.required} className="mt-1.5 block w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 outline-none focus:border-[#004CCD] focus:ring-1 focus:ring-[#004CCD]"><option value="" disabled>Pilih {field.label.toLowerCase()}</option>{fieldOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <input name={field.name} type={field.type ?? "text"} defaultValue={initial === undefined || field.type === "password" ? "" : String(initial)} required={field.required} className="mt-1.5 block w-full rounded-lg border border-[#CBD5E1] px-3 py-2.5 outline-none focus:border-[#004CCD] focus:ring-1 focus:ring-[#004CCD]" />}</label>})}<div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => setIsFormOpen(false)} className="rounded-lg border border-[#CBD5E1] px-4 py-2.5 text-sm font-semibold text-[#475569]">Batal</button><button disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#004CCD] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}Simpan</button></div></form></div></div>}
    </section>
  );
}
