import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, User, Clock, MessageSquare, ChevronRight, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createComment } from "@/actions/comments";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { BlogPostingSchema, BreadcrumbsSchema } from "@/components/seo/JsonLd";

import type { Metadata } from "next";

interface BlogPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 600; // Revalidate blog post every 10 minutes

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    return {
      title: "Article Not Found | Pack Movies Hub",
    };
  }

  const rawBaseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "https://packmovieshub.watch";
  const baseUrl = rawBaseUrl.replace(/\/+$/, "");
  const pageUrl = `${baseUrl}/blogs/${blog.slug}`;

  const title = blog.seoSetting?.seoTitle || `${blog.title} | Pack Movies Hub Cinema Blog`;
  const description = blog.seoSetting?.seoDescription || `${blog.title} - Read in-depth review, analysis, and news on Pack Movies Hub.`;

  return {
    title,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "Pack Movies Hub",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

// Safe database fetch with mockup fallback
async function getBlogBySlug(slug: string) {
  try {
    const blog = await db.blog.findUnique({
      where: { slug },
      include: {
        author: true,
        comments: {
          where: { approved: true },
          include: { user: true },
          orderBy: { createdAt: "desc" },
        },
        seoSetting: true,
      },
    });
    return blog;
  } catch (error) {
    console.warn("Database offline. Using mock blog details fallback.");
    return {
      id: "mock-b1",
      title: "Why 'Dune: Part Two' is a Cinematographic Masterpiece",
      slug: "why-dune-2-is-a-masterpiece",
      content: `
        <h2>Introduction to Villeneuve's Vision</h2>
        <p>In Dune: Part Two, Denis Villeneuve returns to the desert sands of Arrakis with a clearer and more direct intent: to paint an operatic canvas of power, prophecy, and environment. Working with cinematographer Greig Fraser, they create a visual grammar that is both massive and intensely personal.</p>
        
        <h2>The Lighting Strategies of Arrakis</h2>
        <p>A significant portion of the film's success lies in its naturalistic yet alien lighting. Fraser utilized infrared photography for the Harkonnen gladiator sequence on Giedi Prime, producing a high-contrast, black-and-white look that feels entirely devoid of warmth. On Arrakis, they shot during natural twilight and overcast schedules to capture a soft, diffused shadow density that highlights the textures of the sand dunes.</p>
        
        <h2>Scale and Sound Design Integration</h2>
        <p>Villeneuve understands that cinematography doesn't exist in a vacuum. The scale of the massive sandworms is reinforced by Hans Zimmer’s thundering sub-bass configurations and sound effects that vibrate the theatre seats. Camera angles are consistently low, framing human characters against massive architectural columns or vast desert horizons, cementing the themes of individual vulnerability.</p>
        
        <h2>Conclusion</h2>
        <p>Ultimately, Dune: Part Two succeeds because it respects the scale of its source material while making stylistic risks. It is a benchmark for what modern big-budget science fiction can achieve when vision is placed above formula.</p>
      `,
      featuredImage: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200",
      publishDate: new Date("2024-03-10"),
      readingTime: 6,
      author: { name: "Aria Thorne" },
      comments: [
        {
          id: "bc1",
          content: "The Giedi Prime IR sequence was one of the most incredible things I have ever seen on an IMAX screen!",
          createdAt: new Date("2024-03-11"),
          user: { name: "Liam Sterling" },
        },
      ],
      seoSetting: {
        seoTitle: "Cinematography Review: Dune Part Two - Pack Movies Hub",
        seoDescription: "An in-depth cinematographic look into Denis Villeneuve's Dune Part Two, featuring lighting, camera scaling, and IR techniques.",
      },
    };
  }
}

// Simple parser to extract H2 headings for the Auto-TOC
function extractHeadings(htmlContent: string) {
  const headings: { text: string; id: string }[] = [];
  const regex = /<h2>(.*?)<\/h2>/g;
  let match;
  let index = 1;
  while ((match = regex.exec(htmlContent)) !== null) {
    const text = match[1].replace(/<[^>]*>/g, ""); // strip tags
    const id = `heading-${index++}`;
    headings.push({ text, id });
  }
  return headings;
}

// Inject IDs into <h2> tags so TOC anchors resolve correctly
function injectHeadingIds(htmlContent: string) {
  let index = 1;
  return htmlContent.replace(/<h2>/g, () => {
    return `<h2 id="heading-${index++}" class="text-xl sm:text-2xl font-bold text-white mt-8 mb-4 border-l-3 border-gold pl-2">`;
  });
}

export default async function BlogDetailsPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);
  const session = await getServerSession(authOptions);

  if (!blog) {
    return notFound();
  }

  const headings = extractHeadings(blog.content);
  const contentWithIds = injectHeadingIds(blog.content);

  const baseUrl = process.env.NEXTAUTH_URL || "https://packmovieshub.com";
  const breadcrumbItems = [
    { name: "Home", item: `${baseUrl}` },
    { name: "Blogs", item: `${baseUrl}/blogs` },
    { name: blog.title, item: `${baseUrl}/blogs/${blog.slug}` },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <BlogPostingSchema
        title={blog.title}
        description={blog.seoSetting?.seoDescription || blog.title}
        image={blog.featuredImage}
        datePublished={blog.publishDate}
        authorName={blog.author.name || "Editor"}
        url={`${baseUrl}/blogs/${blog.slug}`}
      />
      <BreadcrumbsSchema items={breadcrumbItems} />
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex-grow">
        
        {/* Breadcrumb */}
        <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-6">
          <Link href="/" className="hover:text-gold">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/blogs" className="hover:text-gold">Blog</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-stone-300 line-clamp-1">{blog.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Left/Main Column: Blog Content */}
          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-4">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight">
                {blog.title}
              </h1>

              {/* Meta tags */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1" suppressHydrationWarning>
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(blog.publishDate).toLocaleDateString()}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  By {blog.author.name || "Editor"}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {blog.readingTime} min read
                </span>
              </div>
            </div>

            {/* Featured Image */}
            <div className="relative aspect-[21/9] w-full rounded-2xl overflow-hidden border border-border bg-stone-900 shadow-xl">
              <Image
                src={blog.featuredImage}
                alt={blog.title}
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* HTML Content (Safe inject with basic formatting classes) */}
            <article
              className="text-stone-300 leading-relaxed font-light text-base space-y-4 pt-4 prose prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: contentWithIds }}
            />

            {/* Divider */}
            <hr className="border-border/30 my-12" />

            {/* Discussions Section */}
            <section className="space-y-8">
              <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 border-l-4 border-gold pl-3">
                <MessageSquare className="w-5 h-5 text-gold" /> Article Discussions ({blog.comments?.length || 0})
              </h2>

              {/* Submit Comment */}
              {session ? (
                <form action={async (formData: FormData) => {
                  "use server";
                  const content = formData.get("commentContent") as string;
                  if (content) {
                    await createComment({
                      content,
                      blogId: blog.id,
                    });
                  }
                }} className="space-y-3 bg-secondary/15 p-5 rounded-xl border border-border/40">
                  <h4 className="text-sm font-bold text-white">Join the discussion:</h4>
                  <textarea
                    name="commentContent"
                    required
                    rows={3}
                    placeholder="Type your comment..."
                    className="w-full bg-input border border-border rounded-lg p-3 text-sm focus:outline-none focus:border-gold placeholder:text-muted"
                  />
                  <Button type="submit" variant="primary" size="sm" className="font-bold text-stone-900">
                    Post Comment
                  </Button>
                </form>
              ) : (
                <div className="bg-secondary/15 p-4 border border-border/30 rounded-lg text-xs text-center text-stone-400">
                  Please <Link href="/login" className="text-gold hover:underline font-bold">Sign In</Link> to join the article discussion.
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-4">
                {blog.comments && blog.comments.length > 0 ? (
                  blog.comments.map((comment: any) => (
                    <div key={comment.id} className="p-4 bg-secondary/10 rounded-xl border border-border/20 space-y-2">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="font-bold text-stone-300 flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-gold/80" /> {comment.user.name || "Anonymous"}
                        </span>
                        <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-stone-300 font-light">{comment.content}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-stone-500">No comments yet. Share your thoughts on this topic!</p>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Auto-extracted TOC sidebar */}
          <div className="lg:col-span-1">
            {headings.length > 0 && (
              <div className="sticky top-28 p-5 bg-secondary/20 rounded-2xl border border-border/40 backdrop-blur-md space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white border-b border-border/40 pb-2 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-gold" /> Table of Contents
                </h4>
                <ul className="space-y-3 text-xs text-stone-400 font-medium toc-list">
                  {headings.map((heading) => (
                    <li key={heading.id}>
                      <a href={`#${heading.id}`} className="hover:text-gold block transition-colors leading-relaxed">
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
