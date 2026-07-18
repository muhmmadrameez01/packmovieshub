import * as React from "react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Film,
  Tv,
  BookOpen,
  Settings,
  ShieldAlert,
  BarChart3,
  LogOut,
  FolderOpen,
  Tag,
  Users,
  Globe,
} from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await getServerSession(authOptions);

  // Strict role check
  if (!session || !session.user) {
    redirect("/login");
  }

  const role = (session.user as any).role;
  if (!["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role)) {
    redirect("/");
  }

  return (
    <div className="flex h-screen bg-[#07070a] overflow-hidden">
      
      {/* Sidebar navigation */}
      <aside className="w-64 bg-stone-950/80 border-r border-border/40 backdrop-blur-md flex flex-col justify-between hidden md:flex shrink-0">
        <div className="p-6">
          <Link href="/" className="flex items-center space-x-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold to-accent flex items-center justify-center shadow-lg shadow-gold/20">
              <Film className="w-4.5 h-4.5 text-stone-900" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-gold via-accent to-white bg-clip-text text-transparent tracking-widest">
              ADMIN<span className="text-white">PORTAL</span>
            </span>
          </Link>

          <nav className="space-y-1.5 text-stone-300 font-medium">
            <Link
              href="/admin"
              className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
            >
              <LayoutDashboard className="w-4 h-4 text-gold/80" />
              <span>Overview Analytics</span>
            </Link>
            
            <Link
              href="/admin/movies"
              className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
            >
              <Film className="w-4 h-4 text-gold/80" />
              <span>Movies Manager</span>
            </Link>

            <Link
              href="/admin/tv-shows"
              className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
            >
              <Tv className="w-4 h-4 text-gold/80" />
              <span>TV & Anime Manager</span>
            </Link>

            <Link
              href="/admin/blogs"
              className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
            >
              <BookOpen className="w-4 h-4 text-gold/80" />
              <span>Blogs & Articles</span>
            </Link>

            {role !== "EDITOR" && (
              <>
                <Link
                  href="/admin/ads"
                  className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
                >
                  <FolderOpen className="w-4 h-4 text-gold/80" />
                  <span>Ads slots</span>
                </Link>

                <Link
                  href="/admin/genres"
                  className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
                >
                  <Tag className="w-4 h-4 text-gold/80" />
                  <span>Genres & Metas</span>
                </Link>

                <Link
                  href="/admin/categories"
                  className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
                >
                  <FolderOpen className="w-4 h-4 text-gold/80" />
                  <span>Movie Categories</span>
                </Link>

                <Link
                  href="/admin/languages"
                  className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
                >
                  <Globe className="w-4 h-4 text-gold/80" />
                  <span>Languages Manager</span>
                </Link>
              </>
            )}

            {role === "SUPER_ADMIN" && (
              <Link
                href="/admin/users"
                className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
              >
                <Users className="w-4 h-4 text-gold/80" />
                <span>Users Roles</span>
              </Link>
            )}

            {role !== "EDITOR" && (
              <>
                <Link
                  href="/admin/logs"
                  className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
                >
                  <ShieldAlert className="w-4 h-4 text-gold/80" />
                  <span>System Audit Logs</span>
                </Link>

                <Link
                  href="/admin/settings"
                  className="flex items-center space-x-3 px-3 py-2 text-xs rounded-lg hover:bg-secondary/40 hover:text-gold transition-all"
                >
                  <Settings className="w-4 h-4 text-gold/80" />
                  <span>Site settings</span>
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* Footer info */}
        <div className="p-6 border-t border-border/40 bg-stone-950/20 text-[10px] text-muted-foreground space-y-2">
          <p>Logged in as: <strong className="text-white">{session.user.name || "Admin"}</strong></p>
          <p>Role: <span className="text-gold font-bold">{role}</span></p>
        </div>
      </aside>

      {/* Main Content scrollable grid */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-background">
        {/* Mobile menu trigger */}
        <div className="md:hidden p-4 border-b border-border bg-stone-950/80 flex justify-between items-center">
          <span className="font-bold text-xs bg-gradient-to-r from-gold to-accent bg-clip-text text-transparent">ADMIN PORTAL</span>
          <span className="text-[10px] text-muted-foreground">Logged in as {role}</span>
        </div>

        <div className="p-6 sm:p-8 lg:p-10 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>

    </div>
  );
}
