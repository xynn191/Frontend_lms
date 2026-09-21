import { Menu, Search, UserCircle } from "lucide-react";

interface TopbarProps {
  onOpenSidebar: () => void;
  roleName: string;
  email: string;
}

export function Topbar({ onOpenSidebar, roleName, email }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-white px-4 md:px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <button
          onClick={onOpenSidebar}
          className="rounded-md p-2 text-[#475569] hover:bg-[#F8FAFC] lg:hidden focus:outline-none transition-colors"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Optional Page Title or Breadcrumbs could go here */}
        <h1 className="text-lg font-semibold text-[#0F172A] hidden sm:block capitalize">
          {roleName.replace("-", " ")} Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Global Search */}
        <div className="hidden md:flex relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[#94A3B8]">
            <Search className="h-4 w-4 group-focus-within:text-[#004CCD] transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Cari..."
            className="block w-64 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] pl-10 pr-4 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#004CCD] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#004CCD] transition-all"
          />
        </div>

        {/* User Profile */}
        <button className="flex items-center gap-2 rounded-full p-1 hover:bg-[#F8FAFC] transition-colors focus:outline-none">
          <UserCircle className="h-8 w-8 text-[#94A3B8]" />
          <div className="hidden sm:flex flex-col items-start mr-2">
            <span className="max-w-40 truncate text-sm font-medium text-[#0F172A] leading-tight">{email}</span>
            <span className="text-xs text-[#475569] capitalize leading-tight">{roleName.replace("-", " ")}</span>
          </div>
        </button>
      </div>
    </header>
  );
}
