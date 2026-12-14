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

function getNestedValue(obj: RecordItem | null | undefined, path: string): unknown {
  if (!obj || !path) return undefined;
  return path.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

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

  const downloadTemplate = async () => {
    const XLSX = await import("xlsx");
    // Only include fields that can be created
    const createFields = fields.filter((f) => f.createOnly !== false);
    const headers = createFields.map((f) => f.name);

    // Build intelligent, valid sample row
    const sampleRow = createFields.reduce<Record<string, string>>((acc, f) => {
      const fieldOpts = f.options ?? options[f.name] ?? [];

      if (f.name === "class_id") {
        acc[f.name] = fieldOpts[0]?.value ?? "1";
      } else if (f.name === "gender") {
        acc[f.name] = "L";
      } else if (f.type === "password") {
        acc[f.name] = "Veyora@123";
      } else if (f.type === "email") {
        const prefix = singular.toLowerCase().replace(/[^a-z0-9]/g, "");
        acc[f.name] = `${prefix}1@sekolah.sch.id`;
      } else if (f.name === "nisn") {
        acc[f.name] = "1029384756";
      } else if (f.name === "nip") {
        acc[f.name] = "198507122010011005";
      } else if (f.name === "phone_number") {
        acc[f.name] = "081234567890";
      } else if (f.name === "name") {
        acc[f.name] = `Contoh Nama ${singular}`;
      } else if (fieldOpts.length > 0) {
        acc[f.name] = fieldOpts[0]?.value ?? "";
      } else if (f.valueType === "number") {
        acc[f.name] = "1";
      } else {
        acc[f.name] = `Contoh ${f.label}`;
      }
      return acc;
    }, {});

    const ws = XLSX.utils.json_to_sheet([sampleRow], { header: headers });

    // Set column widths for clean readability
    ws["!cols"] = headers.map((h) => ({
      wch: Math.max(h.length, 18),
    }));

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");

    // Add Panduan / Referensi Sheet if there are select options (like class_id, gender)
    const refData: Record<string, string>[] = [];
    if (options["class_id"] && options["class_id"].length > 0) {
      options["class_id"].forEach((c) => {
        refData.push({
          Kategori: "Kelas",
          "ID / Nilai": c.value,
          "Keterangan / Label": c.label,
        });
      });
    }
    const genderField = fields.find((f) => f.name === "gender");
    if (genderField && genderField.options) {
      genderField.options.forEach((g) => {
        refData.push({
          Kategori: "Gender",
          "ID / Nilai": g.value,
          "Keterangan / Label": g.label,
        });
      });
    }

    if (refData.length > 0) {
      const refWs = XLSX.utils.json_to_sheet(refData);
      refWs["!cols"] = [{ wch: 15 }, { wch: 15 }, { wch: 30 }];
      XLSX.utils.book_append_sheet(wb, refWs, "Referensi_Data");
    }

    XLSX.writeFile(wb, `template_${singular.toLowerCase().replace(/\s+/g, "_")}.xlsx`);
  };

  const importExcel = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setIsImporting(true);
    setError("");
    setNotice("");

    // Known alias dictionary for flexible matching
    const aliases: Record<string, string[]> = {
      email: ["email", "surel", "e-mail", "alamat email", "user email"],
      password: ["password", "kata sandi", "pass", "sandi", "pwd"],
      nisn: ["nisn", "nomor induk siswa nasional", "no induk siswa", "no_induk"],
      nip: ["nip", "nomor induk pegawai", "no induk pegawai", "no_pegawai"],
      name: ["name", "nama", "nama lengkap", "fullname", "nama_lengkap", "nama siswa", "nama guru"],
      gender: ["gender", "jenis kelamin", "jk", "kelamin", "sex", "jenis_kelamin"],
      class_id: ["class_id", "kelas", "class", "id kelas", "id_kelas", "nama kelas", "nama_kelas", "rombel"],
      phone_number: ["phone_number", "phone", "telepon", "nomor telepon", "no hp", "no. hp", "no telp", "no_hp", "nohp"],
    };

    try {
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      if (!sheet) throw new Error("Sheet Excel tidak ditemukan.");
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
      if (!rows.length) throw new Error("File Excel tidak memiliki data baris.");

      const allowedFields = fields.filter((f) => f.createOnly !== false);
      let imported = 0;

      for (const [index, row] of rows.entries()) {
        const rowNum = index + 2; // Excel row numbering (1-indexed + header)

        // Helper to find cell value in row using fuzzy matching
        const getRawValue = (fieldName: string, fieldLabel: string) => {
          if (row[fieldName] !== undefined && String(row[fieldName]).trim() !== "") {
            return row[fieldName];
          }
          if (row[fieldLabel] !== undefined && String(row[fieldLabel]).trim() !== "") {
            return row[fieldLabel];
          }

          const aliasList = [fieldName, fieldLabel, ...(aliases[fieldName] || [])];
          const normalizedAliases = aliasList.map((a) => a.toLowerCase().replace(/[^a-z0-9]/g, ""));

          for (const [key, val] of Object.entries(row)) {
            const normKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
            if (normalizedAliases.includes(normKey) && String(val).trim() !== "") {
              return val;
            }
          }
          return undefined;
        };

        const payload: Record<string, unknown> = {};

        for (const field of allowedFields) {
          const raw = getRawValue(field.name, field.label);
          const strVal = raw !== undefined && raw !== null ? String(raw).trim() : "";

          // Class ID resolution
          if (field.name === "class_id") {
            const classOpts = options["class_id"] || [];
            if (!strVal) {
              if (field.required) {
                throw new Error(`Baris ${rowNum}: Kolom Kelas (class_id) wajib diisi.`);
              }
              continue;
            }

            // 1. Direct value match
            const directMatch = classOpts.find((c) => c.value === strVal);
            if (directMatch) {
              payload["class_id"] = Number(directMatch.value);
            } else {
              // 2. Label match (e.g. "X RPL 1")
              const labelMatch = classOpts.find(
                (c) => c.label.toLowerCase().trim() === strVal.toLowerCase().trim()
              );
              if (labelMatch) {
                payload["class_id"] = Number(labelMatch.value);
              } else {
                // 3. Fallback numeric parse
                const num = Number(strVal);
                if (!isNaN(num) && num > 0) {
                  payload["class_id"] = num;
                } else if (classOpts.length > 0) {
                  const sampleNames = classOpts.slice(0, 4).map((c) => `"${c.label}"`).join(", ");
                  throw new Error(
                    `Baris ${rowNum}: Kelas "${strVal}" tidak ditemukan. Contoh kelas yang terdaftar: ${sampleNames}.`
                  );
                } else {
                  throw new Error(`Baris ${rowNum}: Nilai kelas "${strVal}" tidak valid.`);
                }
              }
            }
            continue;
          }

          // Gender resolution
          if (field.name === "gender") {
            const lower = strVal.toLowerCase();
            if (["l", "laki-laki", "laki - laki", "laki", "pria", "male", "m"].includes(lower)) {
              payload["gender"] = "L";
            } else if (["p", "perempuan", "wanita", "female", "f"].includes(lower)) {
              payload["gender"] = "P";
            } else if (strVal) {
              payload["gender"] = strVal.toUpperCase();
            } else if (field.required) {
              throw new Error(`Baris ${rowNum}: Jenis Kelamin (L/P) wajib diisi.`);
            }
            continue;
          }

          // Password auto-fill default if empty
          if (field.type === "password") {
            payload["password"] = strVal || "Veyora@123";
            continue;
          }

          // Email lower-case & trim
          if (field.type === "email" || field.name === "email") {
            if (!strVal && field.required) {
              throw new Error(`Baris ${rowNum}: Alamat Email wajib diisi.`);
            }
            payload["email"] = strVal.toLowerCase();
            continue;
          }

          // Number field
          if (field.valueType === "number") {
            if (strVal === "") {
              if (field.required) {
                throw new Error(`Baris ${rowNum}: Kolom ${field.label} wajib diisi.`);
              }
            } else {
              payload[field.name] = Number(strVal);
            }
            continue;
          }

          // Default string field
          if (field.required && !strVal) {
            throw new Error(`Baris ${rowNum}: Kolom ${field.label} wajib diisi.`);
          }
          if (strVal !== "" || !field.omitIfEmpty) {
            payload[field.name] = strVal;
          }
        }

        // Check if row is completely empty
        const hasValues = Object.values(payload).some(
          (v) => v !== "" && v !== undefined && v !== 0 && v !== "Veyora@123"
        );
        if (!hasValues) continue;

        // Execute API creation
        await apiRequest(`${endpoint}`, {
          method: "POST",
          body: JSON.stringify(payload),
        }).catch((err) => {
          const detail = payload["name"] || payload["email"] || `Baris ${rowNum}`;
          throw new Error(
            `Baris ${rowNum} (${detail}): ${err instanceof Error ? err.message : "data tidak valid"}`
          );
        });

        imported += 1;
      }

      setNotice(`Berhasil mengimpor ${imported} data ${singular.toLowerCase()} dari Excel.`);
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {title}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={downloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 shadow-2xs hover:bg-emerald-500/20 transition-colors cursor-pointer"
            title="Unduh format template spreadsheet"
          >
            <Download className="h-4 w-4" />
            <span>Template Excel</span>
          </button>
          <label
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-xs font-bold text-[#A8791E] dark:text-[#E5B869] shadow-2xs hover:bg-[var(--primary-soft)] transition-colors ${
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
              id="crud-import-excel"
              name="crud_import_excel"
              type="file"
              accept=".xlsx,.xls"
              className="sr-only"
              onChange={(event) => void importExcel(event)}
              disabled={isImporting}
            />
          </label>
          <button
            onClick={openCreate}
            className="btn btn-primary text-xs shadow-sm hover:shadow-md ring-1 ring-[#E5B869]/30 hover:ring-[#E5B869] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah {singular}</span>
          </button>
        </div>
      </div>

      {/* Notices & Alerts */}
      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
          <p className="font-medium">{error}</p>
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 p-4 text-sm font-semibold text-emerald-300">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* Table & Controls Container */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] dark:bg-[#16080B]/70 backdrop-blur-xl shadow-xl">
        {/* Search & Actions Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/50 px-5 py-3.5">
          {/* Search Input & Dropdown Filters */}
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                id="crud-search-input"
                name="crud_search"
                type="text"
                aria-label={`Cari ${singular.toLowerCase()}`}
                placeholder={`Cari ${singular.toLowerCase()}...`}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] pl-10 pr-4 py-2 text-xs font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#E5B869] focus:outline-none focus:ring-1 focus:ring-[#E5B869]/30 transition-all shadow-2xs"
              />
            </div>

            {/* Dropdown Filters */}
            {filters && filters.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="hidden sm:inline-flex items-center text-[#E2D9DC]/50">
                  <Filter className="h-3.5 w-3.5" />
                </span>
                {filters.map((f) => {
                  const availableOpts = f.options || options[f.name] || [];
                  return (
                    <div key={f.name} className="relative">
                      <select
                        id={`crud-filter-${f.name}`}
                        name={`filter_${f.name}`}
                        aria-label={`Filter ${f.label}`}
                        value={selectedFilters[f.name] || ""}
                        onChange={(e) => {
                          setSelectedFilters((prev) => ({
                            ...prev,
                            [f.name]: e.target.value,
                          }));
                          setCurrentPage(1);
                        }}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] focus:border-[#982040] focus:outline-none focus:ring-1 focus:ring-[#982040]/30 shadow-2xs cursor-pointer"
                      >
                        <option value="">Semua {f.label}</option>
                        {availableOpts.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-[var(--bg-card)] text-[var(--text-primary)]">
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
                    className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 bg-red-950/40 px-2.5 py-2 text-xs font-semibold text-red-300 hover:bg-red-900/50 transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" /> Reset Filter
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Total: <strong className="text-[var(--text-primary)]">{filteredItems.length}</strong> data
            </span>
            <button
              onClick={() => void load()}
              aria-label="Muat ulang data"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2 text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] transition-colors cursor-pointer shadow-2xs"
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
              <thead className="bg-[#260D14] dark:bg-[#18080C] text-xs font-bold uppercase tracking-wider text-white border-b border-[var(--border-subtle)]">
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
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {paginatedItems.map((item, index) => {
                  const rowNumber = (currentPage - 1) * pageSize + index + 1;
                  return (
                    <tr
                      key={String(item.ID)}
                      className="odd:bg-transparent even:bg-neutral-500/[0.03] hover:bg-[var(--primary-soft)] dark:hover:bg-white/[0.06] border-l-4 border-l-transparent hover:border-l-[#E5B869] transition-all"
                    >
                      <td className="px-5 py-3.5 text-xs text-center font-bold text-[var(--text-muted)]">
                        {rowNumber}
                      </td>
                      {columns.map((column) => {
                        const cellVal = displayValue(column.value(item));
                        return (
                          <td
                            key={column.label}
                            className="whitespace-nowrap px-5 py-3.5 text-xs font-medium text-[var(--text-secondary)]"
                          >
                            {cellVal}
                          </td>
                        );
                      })}
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => void openEdit(item)}
                            className="rounded-lg p-1.5 text-[#A8791E] dark:text-[#E5B869] hover:bg-[#E5B869]/15 transition-colors cursor-pointer"
                            aria-label={`Ubah ${singular}`}
                            title="Edit Data"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => triggerDelete(item)}
                            className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer"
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[var(--border-subtle)] px-5 py-3.5 bg-[var(--bg-app)]/50">
            <span className="text-xs text-[var(--text-secondary)]">
              Menampilkan baris{" "}
              <strong className="text-[var(--text-primary)]">{(currentPage - 1) * pageSize + 1}</strong> sampai{" "}
              <strong className="text-[var(--text-primary)]">{Math.min(currentPage * pageSize, filteredItems.length)}</strong> dari{" "}
              <strong className="text-[var(--text-primary)]">{filteredItems.length}</strong> data
            </span>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] cursor-pointer"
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
                          ? "bg-gradient-to-r from-[#982040] to-[#70162E] text-white shadow-2xs ring-1 ring-[#E5B869]/60"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--primary-soft)] hover:text-[var(--primary)]"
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
                    <span key={pageNum} className="text-xs text-[var(--text-muted)] px-1">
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
                className="flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[var(--primary-soft)] hover:text-[var(--primary)] cursor-pointer"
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
            className="fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity animate-fade-in"
            onClick={() => setIsFormOpen(false)}
          />

          <div className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl bg-[var(--bg-card)] shadow-2xl border border-[var(--border-subtle)] animate-fade-in overflow-hidden z-10 text-[var(--text-primary)]">
            <div className="shrink-0 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-app)] px-6 py-4.5">
              <h3 className="text-lg font-bold text-[var(--text-primary)] font-display">
                {editing ? `Ubah ${singular}` : `Tambah ${singular} Baru`}
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-xl p-1.5 text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              key={editing ? `edit-${editing.ID}` : "create"}
              onSubmit={(event) => void submit(event)}
              className="flex flex-col flex-1 overflow-hidden"
            >
              <div className="flex-1 overflow-y-auto space-y-4 p-6">
                {formFields.map((field) => {
                  const key = field.responseKey ?? field.name;
                  const initial = getNestedValue(editing, key);
                  const fieldOptions = field.options ?? options[field.name] ?? [];
                  return (
                    <label key={field.name} className="block text-xs font-bold text-[var(--text-primary)]">
                      {field.label}
                      <span className="ml-1 text-rose-500">*</span>
                      {field.type === "select" ? (
                        <select
                          name={field.name}
                          defaultValue={
                            initial === undefined || initial === null ? "" : String(initial)
                          }
                          required={field.required}
                          className="mt-1.5 block w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[#982040] focus:ring-1 focus:ring-[#982040]/30 transition-all"
                        >
                          <option value="" disabled className="bg-[var(--bg-card)] text-[var(--text-muted)]">
                            Pilih {field.label.toLowerCase()}
                          </option>
                          {fieldOptions.map((option) => (
                            <option key={option.value} value={option.value} className="bg-[var(--bg-card)] text-[var(--text-primary)]">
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
                          className="mt-1.5 block w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] outline-none focus:border-[#982040] dark:focus:border-[#E5B869] focus:ring-1 focus:ring-[#982040]/30 dark:focus:ring-[#E5B869]/30 transition-all"
                        />
                      )}
                    </label>
                  );
                })}
              </div>

              <div className="shrink-0 flex flex-col-reverse gap-2.5 px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-app)] sm:flex-row sm:justify-end">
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
