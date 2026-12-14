import React from "react";
import { LucideIcon, FolderSearch } from "lucide-react";
import Link from "next/link";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
}

export function EmptyState({
  icon: Icon = FolderSearch,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-black/[0.02] dark:bg-white/[0.03] px-6 py-12 text-center animate-fade-in backdrop-blur-md">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--primary-soft)] text-[var(--gold-text)] border border-[var(--primary-border)] shadow-2xs mb-4">
        <Icon className="h-8 w-8 stroke-[1.75]" />
      </div>
      <h3 className="text-base font-bold text-[var(--text-primary)] font-display">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[var(--text-secondary)] leading-relaxed">
        {description}
      </p>
      {action && (
        <div className="mt-6">
          {action.href ? (
            <Link
              href={action.href}
              className="btn btn-primary shadow-sm hover:shadow-md"
            >
              {action.label}
            </Link>
          ) : (
            <button
              onClick={action.onClick}
              type="button"
              className="btn btn-primary shadow-sm hover:shadow-md"
            >
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
