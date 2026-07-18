import * as React from "react";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/Card";
import { Film, BookOpen, MessageSquare, Eye, Download, ShieldCheck, Activity } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getAdminStats() {
  try {
    const [
      moviesCount,
      blogsCount,
      commentsCount,
      adsCount,
      moviesStats,
      recentLogs,
      keywords,
      visitors
    ] = await Promise.all([
      db.movie.count(),
      db.blog.count(),
      db.comment.count(),
      db.ad.count(),
      db.movie.aggregate({
        _sum: {
          views: true,
          downloadsCount: true,
        },
      }),
      db.auditLog.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { user: true },
      }),
      db.searchKeyword.findMany({
        take: 5,
        orderBy: { count: "desc" },
      }),
      db.visitorLog.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
      })
    ]);

    return {
      stats: {
        movies: moviesCount,
        blogs: blogsCount,
        comments: commentsCount,
        views: moviesStats._sum.views || 0,
        downloads: moviesStats._sum.downloadsCount || 0,
        ads: adsCount,
      },
      recentLogs,
      keywords,
      visitors,
      isFallback: false,
    };
  } catch (error) {
    console.warn("Database offline. Generating mockup stats for admin dashboard overview.");
    return {
      stats: {
        movies: 1420,
        blogs: 48,
        comments: 320,
        views: 124000,
        downloads: 48500,
        ads: 4,
      },
      recentLogs: [
        { id: "1", action: "CREATE_MOVIE", details: "Created movie: Dune: Part Two", createdAt: new Date(), user: { name: "System Admin" } },
        { id: "2", action: "UPDATE_SETTINGS", details: "Updated SEO Focus keyword", createdAt: new Date(Date.now() - 3600000), user: { name: "System Admin" } },
      ],
      keywords: [
        { id: "k1", keyword: "dune 2", count: 840 },
        { id: "k2", keyword: "oppenheimer 4k", count: 620 },
      ],
      visitors: [
        { id: "v1", ipHash: "hash1", country: "United States", path: "/movies/dune-part-two", createdAt: new Date() },
        { id: "v2", ipHash: "hash2", country: "India", path: "/", createdAt: new Date(Date.now() - 60000) },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminDashboardOverview() {
  const { stats, recentLogs, keywords, visitors, isFallback } = await getAdminStats();

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
          Overview Analytics
        </h1>
        <p className="text-sm text-stone-400 mt-1 pl-4">
          Visual status summary of Pack Movies Hub content performance and system activity.
        </p>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock statistical aggregated counts. Connect MySQL database in .env to sync live analytics logs.
        </div>
      )}

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Movies */}
        <Card className="bg-secondary/15 border-border/40 p-6 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Movies</span>
            <h2 className="text-3xl font-black text-white">{stats.movies}</h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
            <Film className="w-5 h-5" />
          </div>
        </Card>

        {/* Blogs */}
        <Card className="bg-secondary/15 border-border/40 p-6 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Blogs</span>
            <h2 className="text-3xl font-black text-white">{stats.blogs}</h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
            <BookOpen className="w-5 h-5" />
          </div>
        </Card>

        {/* Views */}
        <Card className="bg-secondary/15 border-border/40 p-6 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Views</span>
            <h2 className="text-3xl font-black text-white">{stats.views.toLocaleString()}</h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
            <Eye className="w-5 h-5" />
          </div>
        </Card>

        {/* Downloads */}
        <Card className="bg-secondary/15 border-border/40 p-6 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Downloads</span>
            <h2 className="text-3xl font-black text-white">{stats.downloads.toLocaleString()}</h2>
          </div>
          <div className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold">
            <Download className="w-5 h-5" />
          </div>
        </Card>
      </div>

      {/* Sub Grids for logs & actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Audit Logs (2/3 width) */}
        <Card className="lg:col-span-2 p-6 bg-secondary/10 border-border/40 space-y-4">
          <div className="flex items-center justify-between border-b border-border/40 pb-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-gold" /> System Activity Log
            </h3>
            <Link href="/admin/logs" className="text-[10px] text-gold hover:underline">
              View All Logs
            </Link>
          </div>
          
          <div className="space-y-4">
            {recentLogs.map((log: any) => (
              <div key={log.id} className="flex justify-between items-start text-xs border-b border-border/10 pb-3 last:border-b-0 last:pb-0">
                <div className="space-y-1">
                  <p className="font-semibold text-stone-200">{log.details}</p>
                  <div className="flex items-center space-x-2 text-[10px] text-stone-500">
                    <span className="bg-stone-900 border border-border/50 px-1.5 py-0.5 rounded text-[9px] text-gold">
                      {log.action}
                    </span>
                    <span>•</span>
                    <span>By {log.user?.name || "System"}</span>
                  </div>
                </div>
                <span className="text-[10px] text-stone-500 shrink-0">
                  {new Date(log.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick Config Links (1/3 width) */}
        <Card className="lg:col-span-1 p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/40 pb-3">
            <ShieldCheck className="w-4.5 h-4.5 text-gold" /> Admin Actions
          </h3>
          
          <div className="flex flex-col space-y-2 text-xs font-semibold text-stone-300">
            <Link href="/admin/movies/new" className="p-3 bg-secondary/30 rounded-lg hover:border-gold/30 border border-transparent hover:text-gold transition-all text-center">
              + Upload New Movie entry
            </Link>
            <Link href="/admin/blogs/new" className="p-3 bg-secondary/30 rounded-lg hover:border-gold/30 border border-transparent hover:text-gold transition-all text-center">
              + Write Blog Post
            </Link>
            <Link href="/admin/settings" className="p-3 bg-secondary/30 rounded-lg hover:border-gold/30 border border-transparent hover:text-gold transition-all text-center">
              Website configuration
            </Link>
          </div>
        </Card>
      </div>

      {/* Sub Grids for keywords & visitor logs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
        {/* Search Keywords */}
        <Card className="p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/40 pb-3">
            Popular Search Keywords
          </h3>
          <div className="space-y-3">
            {keywords.map((kw: any) => (
              <div key={kw.id} className="flex justify-between items-center text-xs">
                <span className="text-stone-300 font-semibold">{kw.keyword}</span>
                <Badge variant="gold">{kw.count} queries</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Visitor Logs */}
        <Card className="p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/40 pb-3">
            Recent Traffic Countries
          </h3>
          <div className="space-y-3">
            {visitors.map((vis: any) => (
              <div key={vis.id} className="flex justify-between items-center text-xs">
                <div className="space-y-0.5">
                  <p className="text-stone-300 font-semibold truncate max-w-[200px]">{vis.path}</p>
                  <p className="text-[10px] text-stone-500 font-mono">{vis.ipHash.slice(0, 8)}...</p>
                </div>
                <Badge variant="secondary">{vis.country}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

    </div>
  );
}
