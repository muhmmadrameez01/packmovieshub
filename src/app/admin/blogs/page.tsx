import * as React from "react";
import { db } from "@/lib/db";
import { deleteBlog } from "@/actions/blogs";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Trash2, Edit2, Calendar } from "lucide-react";

export const dynamic = "force-dynamic";

async function getBlogsList() {
  try {
    const blogs = await db.blog.findMany({
      orderBy: { publishDate: "desc" },
    });
    return { blogs, isFallback: false };
  } catch (error) {
    console.warn("Database offline. Generating mock blogs listing for admin manager.");
    return {
      blogs: [
        { id: "b1", title: "Why 'Dune: Part Two' is a Cinematographic Masterpiece", slug: "why-dune-2-is-a-masterpiece", featuredImage: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400", status: "PUBLISHED", publishDate: new Date() },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminBlogsPage() {
  const { blogs, isFallback } = await getBlogsList();

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
            Blogs & Articles Editor
          </h1>
          <p className="text-sm text-stone-400 mt-1 pl-4">
            Manage movie news, reviews, guides, and schedule articles for automated publication.
          </p>
        </div>
        <Link href="/admin/blogs/new" className="self-start sm:self-auto">
          <Button variant="primary" className="font-bold text-stone-900 gap-1.5 px-6">
            <BookOpen className="w-4 h-4 fill-stone-900" /> + Compose Article
          </Button>
        </Link>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock blog entries. Set up the database string in .env to display live entries.
        </div>
      )}

      {/* Blogs list */}
      <div className="grid grid-cols-1 gap-4">
        {blogs.map((blog) => (
          <Card key={blog.id} className="p-4 bg-secondary/15 border-border/40 hover:border-gold/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            <div className="flex items-center space-x-4">
              {/* Image thumbnail */}
              <div className="relative w-16 h-12 rounded overflow-hidden bg-stone-900 shrink-0 border border-border">
                <Image
                  src={blog.featuredImage}
                  alt={blog.title}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Title & info */}
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h4 className="font-bold text-sm text-white line-clamp-1">{blog.title}</h4>
                  <Badge variant={blog.status === "PUBLISHED" ? "success" : "secondary"} className="text-[9px] py-0 px-1.5 scale-90">
                    {blog.status}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2 text-[10px] text-muted-foreground">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(blog.publishDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 self-end sm:self-auto">
              <Link href={`/admin/blogs/new?id=${blog.id}`}>
                <Button variant="outline" size="sm" className="p-2 gap-1 text-[11px]">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </Button>
              </Link>
              <form action={async () => {
                "use server";
                await deleteBlog(blog.id);
              }}>
                <Button type="submit" variant="danger" size="sm" className="p-2">
                  <Trash2 className="w-3.5 h-3.5 text-white" />
                </Button>
              </form>
            </div>

          </Card>
        ))}
      </div>

    </div>
  );
}
