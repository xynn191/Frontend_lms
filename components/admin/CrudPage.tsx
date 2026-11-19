"use client";

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  FileSpreadsheet,
  Filter,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
  CheckCircle2,
} from "lucide-react";
import { apiRequest, ApiResponse } from "@/lib/api";
import * as XLSX from "xlsx";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { DeleteDialog } from "@/components/ui/DeleteDialog";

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

export type ResourceFilter = {
  name: string;
  label: string;
  optionsEndpoint?: string;
  options?: SelectOption[];
  optionLabel?: (item: RecordItem) => string;
  filterFn?: (item: RecordItem, filterValue: string) => boolean;
};

type CrudPageProps = {
  title: string;
  description: string;
  singular: string;
  endpoint: string;
  getById?: boolean;
  fields: ResourceField[];
  columns: ResourceColumn[];
  filters?: ResourceFilter[];
};

const displayValue = (value: unknown) =>
  value === null || value === undefined || value === "" ? "—" : String(value);

export function CrudPage({
  title,
  description,
  singular,
  endpoint,
  getById = false,
  fields,
  columns,
  filters,
}: CrudPageProps) {
  const [items, setItems] = useState<RecordItem[]>([]);
  const [options, setOptions] = useState<Record<string, SelectOption[]>>({});
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Search & Pagination States
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Custom Delete Dialog States
  const [deletingItem, setDeletingItem] = useState<RecordItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const remoteFields = fields.filter((field) => field.optionsEndpoint);
      const remoteFilters = (filters || []).filter((f) => f.optionsEndpoint);

      const [resource, ...allOptionResults] = await Promise.all([
        apiRequest<ApiResponse<RecordItem[]>>(endpoint),
        ...remoteFields.map((field) =>
          apiRequest<ApiResponse<RecordItem[]>>(field.optionsEndpoint as string)
        ),
        ...remoteFilters.map((f) =>
          apiRequest<ApiResponse<RecordItem[]>>(f.optionsEndpoint as string)
        ),
      ]);

      const fieldOptionResults = allOptionResults.slice(0, remoteFields.length);
      const filterOptionResults = allOptionResults.slice(remoteFields.length);

      setItems(resource.data || []);

      const fieldOptionsMap = Object.fromEntries(
        remoteFields.map((field, index) => [
          field.name,
          (fieldOptionResults[index]?.data || []).map((item) => ({
            value: String(item.ID),
            label: field.optionLabel?.(item) ?? String(item.Name),
          })),
        ])
      );

      const filterOptionsMap = Object.fromEntries(
        remoteFilters.map((f, index) => [
          f.name,
          (filterOptionResults[index]?.data || []).map((item) => ({
            value: String(item.ID),
            label: f.optionLabel?.(item) ?? String(item.Name),
          })),
        ])
      );

      setOptions({ ...fieldOptionsMap, ...filterOptionsMap });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Data tidak dapat dimuat.");
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, fields, filters]);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(initialLoad);
  }, [load]);

  // Client-side search & dropdown filtering
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // 1. Filter checks
      for (const [filterName, filterVal] of Object.entries(selectedFilters)) {
        if (!filterVal) continue;
        const filterDef = filters?.find((f) => f.name === filterName);
        if (filterDef?.filterFn) {
          if (!filterDef.filterFn(item, filterVal)) return false;
        } else {
          const itemVal = item[filterName];
          if (itemVal !== undefined && itemVal !== null) {
            if (String(itemVal) !== filterVal) return false;
          } else {
            const relKey = filterName.replace(/ID$/, "");
            const relation = item[relKey] as RecordItem | undefined;
            if (relation && relation.ID !== undefined) {
              if (String(relation.ID) !== filterVal) return false;
            } else {
              return false;
            }
          }
        }
      }

      // 2. Search query check
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase();
      return columns.some((col) => {
        const val = col.value(item);
        return val ? String(val).toLowerCase().includes(query) : false;
      });
    });
  }, [items, selectedFilters, filters, columns, searchQuery]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, currentPage, pageSize]);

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
      setError(
        err instanceof Error
          ? err.message
          : `Data ${singular.toLowerCase()} tidak dapat dimuat.`
      );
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
        })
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
      setError(
        err instanceof Error
          ? err.message
          : `Gagal menyimpan ${singular.toLowerCase()}.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerDelete = (item: RecordItem) => {
    setDeletingItem(item);
  };

  const confirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(`${endpoint}/${deletingItem.ID}`, { method: "DELETE" });
      setNotice(`${singular} berhasil dihapus.`);
      setDeletingItem(null);
      await load();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `Gagal menghapus ${singular.toLowerCase()}.`
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const downloadTemplate = () => {
    const headers = fields.map((f) => f.name);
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
        await apiRequest(`${endpoint}`, { method: "POST", body: JSON.stringify(payload) }).catch(
          (err) => {
            throw new Error(
              `Baris ${index + 2}: ${err instanceof Error ? err.message : "data tidak valid"}`
            );
          }
        );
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
    <section className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#E8E2E4] pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#260D14]">
            {title}
          </h2>
          <p className="mt-1 text-sm text-[#574A4F]">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={downloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-white px-3.5 py-2.5 text-xs font-bold text-emerald-700 shadow-2xs hover:bg-emerald-50 transition-colors cursor-pointer"
            title="Unduh format template spreadsheet"
          >
            <Download className="h-4 w-4" />
            <span>Template Excel</span>
          </button>
          <label
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#982040] bg-white px-3.5 py-2.5 text-xs font-bold text-[#982040] shadow-2xs hover:bg-[#FFF0F3] transition-colors ${
              isImporting ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {isImporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-4 w-4" />
            )}
            <span>{isImporting ? "Mengimpor..." : "Import Excel"}</span>
            <input
              type="file"
              accept=".xlsx,.xls"
              className="sr-only"
              onChange={(event) => void importExcel(event)}
              disabled={isImporting}
            />
          </label>
          <button
            onClick={openCreate}
            className="btn btn-primary text-xs shadow-sm hover:shadow-md cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah {singular}</span>
          </button>
        </div>
      </div>

      {/* Notices & Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="font-medium">{error}</p>
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>{notice}</span>
        </div>
      )}

      {/* Table & Controls Container */}
      <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
        {/* Search & Actions Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FAFC]/50 px-5 py-3.5">
          {/* Search Input & Dropdown Filters */}
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
              <input
                type="text"
                placeholder={`Cari ${singular.toLowerCase()}...`}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl border border-[#CBD5E1] bg-white pl-10 pr-4 py-2 text-xs font-medium text-[#1F1518] placeholder:text-[#94A3B8] focus:border-[#982040] focus:outline-none focus:ring-2 focus:ring-[#982040]/15 transition-all shadow-2xs"
              />
            </div>

            {/* Dropdown Filters */}
            {filters && filters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="hidden sm:inline-flex items-center text-[#94A3B8]">
                  <Filter className="h-3.5 w-3.5" />
                </span>
                {filters.map((f) => {
                  const availableOpts = f.options || options[f.name] || [];
                  return (
                    <div key={f.name} className="relative">
                      <select
                        value={selectedFilters[f.name] || ""}
                        onChange={(e) => {
                          setSelectedFilters((prev) => ({
                            ...prev,
                            [f.name]: e.target.value,
                          }));
                          setCurrentPage(1);
                        }}
                        className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-semibold text-[#1F1518] focus:border-[#982040] focus:outline-none focus:ring-2 focus:ring-[#982040]/15 shadow-2xs cursor-pointer"
                      >
                        <option value="">Semua {f.label}</option>
                        {availableOpts.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}

                {Object.values(selectedFilters).some(Boolean) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFilters({});
                      setCurrentPage(1);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-xs font-semibold text-red-600 hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" /> Reset Filter
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs font-semibold text-[#64748B]">
              Total: <strong>{filteredItems.length}</strong> data
            </span>
            <button
              onClick={() => void load()}
              aria-label="Muat ulang data"
              className="rounded-xl border border-[#E8E2E4] bg-white p-2 text-[#574A4F] hover:bg-[#FAF7F8] hover:text-[#982040] transition-colors cursor-pointer shadow-2xs"
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>

        {/* Loading / Empty / Data Table */}
        {isLoading ? (
          <div className="p-4">
            <SkeletonTable rows={5} cols={columns.length + 1} />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title={`Belum ada data ${singular.toLowerCase()}`}
              description={
                searchQuery || Object.values(selectedFilters).some(Boolean)
                  ? `Tidak ada hasil yang sesuai dengan filter atau kata kunci pencarian. Coba sesuaikan filter Anda.`
                  : `Mulai dengan menambahkan data ${singular.toLowerCase()} pertama Anda ke dalam sistem.`
              }
              action={
                searchQuery || Object.values(selectedFilters).some(Boolean)
                  ? {
                      label: "Reset Filter & Pencarian",
                      onClick: () => {
                        setSearchQuery("");
                        setSelectedFilters({});
                      },
                    }
                  : { label: `Tambah ${singular}`, onClick: openCreate }
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#260D14] text-xs font-bold uppercase tracking-wider text-white">
                <tr>
                  <th className="px-5 py-3.5 w-12 text-center text-rose-200/70">#</th>
                  {columns.map((column) => (
                    <th key={column.label} className="px-5 py-3.5 font-bold">
                      {column.label}
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-right font-bold w-28">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E2E4]">
                {paginatedItems.map((item, index) => {
                  const rowNumber = (currentPage - 1) * pageSize + index + 1;
                  return (
                    <tr
                      key={String(item.ID)}
                      className="odd:bg-white even:bg-[#FAF7F8]/60 hover:bg-[#FFF0F3]/70 transition-colors"
                    >
                      <td className="px-5 py-3.5 text-xs text-center font-bold text-[#9C8E93]">
                        {rowNumber}
                      </td>
                      {columns.map((column) => {
                        const cellVal = displayValue(column.value(item));
                        return (
                          <td
                            key={column.label}
                            className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-[#1F1518]"
                          >
                            {cellVal}
                          </td>
                        );
                      })}
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => void openEdit(item)}
                            className="rounded-lg p-1.5 text-[#982040] hover:bg-[#FFF0F3] transition-colors cursor-pointer"
                            aria-label={`Ubah ${singular}`}
                            title="Edit Data"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => triggerDelete(item)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                            aria-label={`Hapus ${singular}`}
                            title="Hapus Data"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {!isLoading && filteredItems.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#E8E2E4] px-5 py-3.5 bg-[#FAF7F8]/40">
            <span className="text-xs text-[#64748B]">
              Menampilkan baris{" "}
              <strong>{(currentPage - 1) * pageSize + 1}</strong> sampai{" "}
              <strong>{Math.min(currentPage * pageSize, filteredItems.length)}</strong> dari{" "}
              <strong>{filteredItems.length}</strong> data
            </span>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-semibold text-[#574A4F] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#FAF7F8] cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }).map((_, p) => {
                const pageNum = p + 1;
                if (
                  pageNum === 1 ||
                  pageNum === totalPages ||
                  (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                ) {
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`h-7 w-7 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        currentPage === pageNum
                          ? "bg-[#982040] text-white shadow-2xs"
                          : "border border-[#CBD5E1] bg-white text-[#574A4F] hover:bg-[#FAF7F8]"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                } else if (
                  pageNum === currentPage - 2 ||
                  pageNum === currentPage + 2
                ) {
                  return (
                    <span key={pageNum} className="text-xs text-[#94A3B8] px-1">
                      ...
                    </span>
                  );
                }
                return null;
              })}

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs font-semibold text-[#475569] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F8FAFC] cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteDialog
        isOpen={Boolean(deletingItem)}
        itemName={deletingItem ? String(deletingItem.Name || deletingItem.Title || deletingItem.Code || singular) : undefined}
        isDeleting={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeletingItem(null)}
      />

      {/* Modal Form Dialog */}
      {mounted && isFormOpen && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div
            className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-sm transition-opacity animate-fade-in"
            onClick={() => setIsFormOpen(false)}
          />

          <div className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 border border-[#E8E2E4] animate-fade-in overflow-hidden z-10">
            <div className="shrink-0 flex items-center justify-between border-b border-[#E8E2E4] bg-white px-6 py-4.5">
              <h3 className="text-lg font-bold text-[#260D14]">
                {editing ? `Ubah ${singular}` : `Tambah ${singular} Baru`}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-xl p-1.5 text-[#64748B] hover:bg-[#FAF7F8] hover:text-[#1F1518] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(event) => void submit(event)} className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto space-y-4 p-6">
                {formFields.map((field) => {
                  const key = field.responseKey ?? field.name;
                  const initial = editing?.[key];
                  const fieldOptions = field.options ?? options[field.name] ?? [];
                  return (
                    <label key={field.name} className="block text-xs font-bold text-[#334155]">
                      {field.label}
                      <span className="ml-1 text-red-500">{field.required ? "*" : ""}</span>
                      {field.type === "select" ? (
                        <select
                          name={field.name}
                          defaultValue={
                            initial === undefined || initial === null ? "" : String(initial)
                          }
                          required={field.required}
                          className="mt-1.5 block w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-xs text-[#1F1518] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15 transition-all"
                        >
                          <option value="" disabled>
                            Pilih {field.label.toLowerCase()}
                          </option>
                          {fieldOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          name={field.name}
                          type={field.type ?? "text"}
                          defaultValue={
                            initial === undefined || field.type === "password"
                              ? ""
                              : String(initial)
                          }
                          required={field.required}
                          className="mt-1.5 block w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-xs text-[#1F1518] outline-none focus:border-[#982040] focus:ring-2 focus:ring-[#982040]/15 transition-all"
                        />
                      )}
                    </label>
                  );
                })}
              </div>

              <div className="shrink-0 flex flex-col-reverse gap-2.5 px-6 py-4 border-t border-[#E8E2E4] bg-[#FAF7F8]/50 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="btn btn-outline text-xs"
                >
                  Batal
                </button>
                <button
                  disabled={isSubmitting}
                  className="btn btn-primary text-xs disabled:opacity-60 cursor-pointer shadow-xs"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editing ? "Perbarui Data" : "Simpan Data"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
