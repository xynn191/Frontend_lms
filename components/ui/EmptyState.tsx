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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CBD5E1] bg-[#FAF7F8]/60 px-6 py-12 text-center animate-fade-in">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0F3] text-[#982040] shadow-sm mb-4">
        <Icon className="h-8 w-8 stroke-[1.75]" />
      </div>
      <h3 className="text-base font-semibold text-[#1F1518]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#64748B] leading-relaxed">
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
