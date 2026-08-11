import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { db } from "@/lib/db";
import Image from "next/image";
import Link from "next/link";
import { Calendar, User, Clock, ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/Card";

export const revalidate = 1800; // Revalidate list page every 30 minutes

async function getBlogs() {
  try {
    const blogs = await db.blog.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishDate: "desc" },
      include: { author: true },
    });
    return { blogs, isFallback: false };
  } catch (error) {
    console.warn("Database offline. Using mock blogs fallback.");
    const mockBlogs = [
      {
        id: "b1",
        title: "Why 'Dune: Part Two' is a Cinematographic Masterpiece",
        slug: "why-dune-2-is-a-masterpiece",
        featuredImage: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600",
        publishDate: new Date("2024-03-10"),
        readingTime: 6,
        shortDescription: "Explore how Denis Villeneuve and Greig Fraser achieved the stunning visual aesthetic and world-building depth of Arrakis.",
        author: { name: "Aria Thorne" },
      },
      {
        id: "b2",
        title: "The Ultimate Guide to 4K Blu-ray HDR Formats: HDR10 vs Dolby Vision",
        slug: "guide-to-4k-hdr-formats",
        featuredImage: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=600",
        publishDate: new Date("2024-02-18"),
        readingTime: 8,
        shortDescription: "Understand the core technical differences between HDR10, HDR10+, and Dolby Vision to build your ultimate home theater setup.",
        author: { name: "Marcus Gold" },
      },
    ];
    return { blogs: mockBlogs, isFallback: true };
  }
}

export default async function BlogsPage() {
  const { blogs, isFallback } = await getBlogs();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex-grow space-y-10">
        
        {/* Title Section */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-4 text-glow">
            Editorial & Cinema News
          </h1>
          <p className="text-sm text-stone-400 max-w-xl pl-5">
            Read reviews, tech guides, and movie release notes compiled by Pack Movies Hub film editors.
          </p>
        </div>

        {isFallback && (
          <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
            Preview Mode: Showing mock blogs. Setup database credentials in .env to sync live posts.
          </div>
        )}

        {/* Blogs grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {blogs.map((blog: any) => (
            <Card key={blog.id} className="p-4 bg-secondary/15 hover:border-gold/30 hover:shadow-gold/5 transition-all duration-300 flex flex-col md:flex-row gap-6">
              <div className="relative aspect-[16/10] w-full md:w-56 overflow-hidden rounded-lg shrink-0 bg-stone-900">
                <Image
                  src={blog.featuredImage}
                  alt={blog.title}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-grow flex flex-col justify-between py-1 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1" suppressHydrationWarning>
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(blog.publishDate).toLocaleDateString()}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {blog.readingTime} min read
                    </span>
                  </div>
                  <Link href={`/blogs/${blog.slug}`}>
                    <h3 className="font-bold text-lg text-white hover:text-gold transition-colors line-clamp-2 leading-snug">
                      {blog.title}
                    </h3>
                  </Link>
                  <p className="text-xs text-stone-400 line-clamp-2 font-light">
                    {blog.shortDescription || "Read our complete article detailing this topic."}
                  </p>
                </div>
                
                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-stone-500 flex items-center gap-1">
                    <User className="w-3 h-3" /> By {blog.author.name || "Editor"}
                  </span>
                  <Link href={`/blogs/${blog.slug}`} className="text-xs text-gold font-semibold flex items-center gap-1 hover:underline">
                    Read Post <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
