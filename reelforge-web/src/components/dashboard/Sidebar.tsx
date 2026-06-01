"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Film, Settings, LogOut, Menu, X, Music } from "lucide-react";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import clsx from "clsx";

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Templates", href: "/templates", icon: Film },
    { name: "Trending Music", href: "/music", icon: Music },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const toggleMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#050505]/80 backdrop-blur-xl border-r border-white/5 relative z-20">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500 flex items-center gap-2 tracking-tight">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center shadow-[0_0_15px_rgba(168,85,247,0.5)]">
            <Film className="w-5 h-5 text-white" />
          </div>
          ReelForge
        </h1>
      </div>

      <nav className="flex-1 px-4 space-y-1.5 mt-4">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname.startsWith(link.href);
          return (
            <Link
              key={link.name}
              href={link.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-300 relative group",
                isActive
                  ? "text-white bg-white/5 border border-white/10 shadow-[0_0_20px_rgba(168,85,247,0.15)]"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              )}
              onClick={() => setMobileMenuOpen(false)}
            >
              {isActive && (
                <div className="absolute left-0 w-1 h-6 bg-purple-500 rounded-r-full shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
              )}
              <Icon className={clsx("w-5 h-5", isActive ? "text-purple-400" : "group-hover:text-purple-400 transition-colors")} />
              {link.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 mt-auto bg-black/20">
        <div className="flex items-center gap-3 mb-4 px-2">
          {session?.user?.image ? (
            <img src={session.user.image} alt="User avatar" className="w-10 h-10 rounded-full border border-white/20 shadow-[0_0_10px_rgba(255,255,255,0.1)]" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white font-bold border border-white/10">
              {session?.user?.name?.charAt(0) || session?.user?.email?.charAt(0) || "U"}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">
              {session?.user?.name || "Creator"}
            </p>
            <p className="text-xs text-zinc-500 truncate">
              {session?.user?.email || "Pro Plan"}
            </p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="md:hidden fixed top-0 left-0 w-full h-16 bg-[#050505]/90 backdrop-blur-md border-b border-white/10 z-30 flex items-center justify-between px-4">
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-500">ReelForge</h1>
        <button onClick={toggleMenu} className="p-2 -mr-2 text-zinc-400 hover:text-white">
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <aside className="hidden md:block w-64 h-screen shrink-0 sticky top-0 border-r border-white/5 shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-20 pt-16 bg-black/60 backdrop-blur-sm" onClick={toggleMenu}>
          <div className="w-64 h-full shadow-2xl border-r border-white/10" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
