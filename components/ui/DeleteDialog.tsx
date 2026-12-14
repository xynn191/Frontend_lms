"use client";

import React, { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface DeleteDialogProps {
  isOpen: boolean;
  title?: string;
  itemName?: string;
  description?: string;
  isDeleting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function DeleteDialog({
  isOpen,
  title = "Hapus Data",
  itemName,
  description = "Tindakan ini tidak dapat dibatalkan. Data akan dihapus secara permanen dari sistem.",
  isDeleting = false,
  onConfirm,
  onCancel,
}: DeleteDialogProps) {
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
            onClick={isDeleting ? undefined : onCancel}
          />

          {/* Dialog Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="relative w-full max-w-md transform overflow-hidden rounded-2xl bg-[var(--bg-card)] p-6 shadow-2xl border border-[var(--border-subtle)] z-10 text-[var(--text-primary)]"
          >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10 dark:bg-red-950/50 border border-red-500/30 text-red-500 dark:text-red-400">
            <AlertTriangle className="h-6 w-6 stroke-[2]" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-[var(--text-primary)] font-display">{title}</h3>
            <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
              {itemName ? (
                <>
                  Apakah Anda yakin ingin menghapus{" "}
                  <strong className="text-[var(--text-primary)] font-semibold">&ldquo;{itemName}&rdquo;</strong>?{" "}
                  {description}
                </>
              ) : (
                description
              )}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="btn btn-outline"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:brightness-110 transition-all disabled:opacity-60 cursor-pointer"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isDeleting ? "Menghapus..." : "Ya, Hapus"}
          </button>
        </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
