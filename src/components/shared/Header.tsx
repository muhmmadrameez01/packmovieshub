"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Search, Film, Tv, BookOpen, User, LogOut, LayoutDashboard, Menu, X, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

export function Header() {
  const router = useRouter();
  const { data: session } = useSession();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  
  const [categories, setCategories] = React.useState<Array<{ name: string; slug: string }>>([]);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [mobileCategoriesOpen, setMobileCategoriesOpen] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch((err) => console.warn("Failed to load header categories:", err));
  }, []);

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isStaff = session?.user && ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes((session.user as any).role);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 w-full",
        scrolled
          ? "bg-background/80 backdrop-blur-md border-b border-border py-3"
          : "bg-transparent py-5"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2 group select-none">
          <div className="relative h-16 w-52 flex items-center">
            <Image
              src="/logo.png"
              alt="Pack Movies Hub Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
        </Link>

        {/* Navigation Items (Desktop) */}
        <nav className="hidden md:flex items-center space-x-8">
          <Link href="/movies" className="text-sm font-medium text-foreground/80 hover:text-gold transition-colors flex items-center gap-1.5">
            <Film className="w-4 h-4" /> Movies
          </Link>
          <Link href="/pack-collection" className="text-sm font-medium text-foreground/80 hover:text-gold transition-colors flex items-center gap-1.5">
            <FolderOpen className="w-4 h-4 text-gold/80" /> Pack Movies
          </Link>
          <Link href="/tv-shows" className="text-sm font-medium text-foreground/80 hover:text-gold transition-colors flex items-center gap-1.5">
            <Tv className="w-4 h-4" /> TV Shows
          </Link>

          {/* Categories Dropdown Menu */}
          <div
            className="relative group cursor-pointer py-2 z-50"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <span className="text-sm font-medium text-foreground/80 hover:text-gold transition-colors flex items-center gap-1.5 select-none">
              <FolderOpen className="w-4 h-4 text-gold/80" /> Categories <span className="text-[10px] text-muted transition-transform duration-200 group-hover:rotate-180">▼</span>
            </span>
            {dropdownOpen && categories.length > 0 && (
              <div className="absolute top-full left-0 mt-1 w-56 bg-stone-950/95 border border-border/80 rounded-xl shadow-2xl backdrop-blur-md overflow-hidden py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/movies?category=${cat.slug}`}
                    className="block px-4 py-2 text-xs text-stone-300 hover:text-gold hover:bg-secondary/40 transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/blogs" className="text-sm font-medium text-foreground/80 hover:text-gold transition-colors flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Blog
          </Link>
        </nav>

        {/* Action Controls */}
        <div className="hidden md:flex items-center space-x-4">
          <form
            action="/search"
            method="GET"
            className="relative"
          >
            <input
              type="text"
              name="q"
              placeholder="Search..."
              className="bg-secondary/60 border border-border/60 hover:border-gold/50 rounded-full py-1.5 pl-4 pr-10 text-xs w-48 focus:w-64 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all duration-300 placeholder:text-muted text-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-3 top-2 text-muted hover:text-gold transition-colors">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* User Authenticated */}
          {session ? (
            <div className="flex items-center space-x-3">
              {isStaff && (
                <Link href="/admin">
                  <Button variant="outline" size="sm" className="gap-1">
                    <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                  </Button>
                </Link>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-xs"
                onClick={() => signOut()}
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </Button>
            </div>
          ) : (
            <Link href="/login">
              <Button variant="primary" size="sm" className="gap-1">
                <User className="w-3.5 h-3.5" /> Sign In
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile controls toggle */}
        <div className="flex items-center space-x-3 md:hidden">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 text-foreground/80 hover:text-gold"
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-foreground/80 hover:text-gold"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Search input bar */}
      {searchOpen && (
        <div className="md:hidden w-full px-4 py-3 bg-background/95 border-b border-border">
          <form
            action="/search"
            method="GET"
            className="relative"
          >
            <input
              type="text"
              name="q"
              placeholder="Search movies, tv shows, anime..."
              className="bg-secondary/80 border border-border w-full rounded-md py-2 pl-4 pr-10 text-sm focus:outline-none focus:border-gold text-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="absolute right-3 top-2.5 text-muted hover:text-gold transition-colors">
              <Search className="w-4.5 h-4.5" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-background/95 border-b border-border backdrop-blur-lg absolute left-0 right-0 top-full px-4 py-6 flex flex-col space-y-4">
          <Link
            href="/pack-collection"
            className="text-lg font-medium border-b border-border/30 pb-2 flex items-center gap-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            <FolderOpen className="w-5 h-5 text-gold/80" /> Pack Movies
          </Link>
          <Link
            href="/movies"
            className="text-lg font-medium border-b border-border/30 pb-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            Movies
          </Link>
          
          {/* Mobile Categories Collapsible */}
          <div className="border-b border-border/30 pb-2 space-y-2">
            <button
              onClick={() => setMobileCategoriesOpen(!mobileCategoriesOpen)}
              className="text-lg font-medium w-full text-left flex justify-between items-center outline-none"
            >
              <span>Categories</span>
              <span className={cn("text-xs transition-transform", mobileCategoriesOpen && "rotate-180")}>▼</span>
            </button>
            {mobileCategoriesOpen && (
              <div className="pl-4 flex flex-col space-y-2 text-sm text-stone-400">
                {categories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/movies?category=${cat.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="hover:text-gold transition-colors py-1 block"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/tv-shows"
            className="text-lg font-medium border-b border-border/30 pb-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            TV Shows
          </Link>
          <Link
            href="/blogs"
            className="text-lg font-medium border-b border-border/30 pb-2"
            onClick={() => setMobileMenuOpen(false)}
          >
            Blog
          </Link>
          {session ? (
            <div className="flex flex-col space-y-3 pt-2">
              {isStaff && (
                <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-center">
                    Dashboard
                  </Button>
                </Link>
              )}
              <Button variant="ghost" onClick={() => signOut()} className="w-full justify-center">
                Logout
              </Button>
            </div>
          ) : (
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="pt-2">
              <Button variant="primary" className="w-full justify-center">
                Sign In
              </Button>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
