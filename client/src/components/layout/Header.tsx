import { Link } from "wouter";
import { Search, User } from "lucide-react";

export function Header() {
  return (
    <header className="bg-white border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center gap-2" data-testid="link-home">
            <div className="text-[#003B5C] font-bold text-3xl tracking-tighter uppercase">
              Somfy<span className="text-[#F9B800]">.</span>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#003B5C]">
            <Link href="/" className="text-[#F9B800]" data-testid="link-nav-sav">SAV</Link>
            <Link href="/tickets" className="hover:text-[#F9B800] transition-colors" data-testid="link-nav-admin">ADMIN</Link>
          </nav>
        </div>
        <div className="flex items-center gap-4 text-[#003B5C]">
          <button className="p-2 hover:bg-slate-100 rounded-full transition-colors" data-testid="btn-search">
            <Search className="w-5 h-5" />
          </button>
          <button className="p-2 hover:bg-slate-100 rounded-full transition-colors" data-testid="btn-user">
            <User className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
