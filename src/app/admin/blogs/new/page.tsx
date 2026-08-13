"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createBlog, updateBlog, getBlogForEdit } from "@/actions/blogs";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, Save, Calendar, Film } from "lucide-react";
import Link from "next/link";
import { ImageUpload } from "@/components/shared/ImageUpload";
import dynamic from "next/dynamic";
import "suneditor/dist/css/suneditor.min.css"; // Import Sun Editor's CSS File

// Dynamically load SunEditor to avoid SSR (document/window undefined) issues in Next.js
const SunEditor = dynamic(() => import("suneditor-react"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center p-20 border border-border/40 rounded-lg bg-input text-stone-400 text-xs">
      <Film className="w-6 h-6 text-gold animate-spin mb-2" />
      <span>Loading Premium HTML Text Editor...</span>
    </div>
  ),
});

export default function BlogFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [featuredImage, setFeaturedImage] = React.useState("");
  const [content, setContent] = React.useState("");
  const [status, setStatus] = React.useState("DRAFT");
  const [publishDate, setPublishDate] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  // Load existing blog details in edit mode
  React.useEffect(() => {
    async function loadBlog() {
      if (editId) {
        try {
          setLoading(true);
          const existing = await getBlogForEdit(editId);
          if (existing) {
            setTitle(existing.title || "");
            setSlug(existing.slug || "");
            setFeaturedImage(existing.featuredImage || "");
            setContent(existing.content || "");
            setStatus(existing.status || "DRAFT");
            if (existing.publishDate) {
              setPublishDate(
                new Date(new Date(existing.publishDate).getTime() - new Date().getTimezoneOffset() * 60000)
                  .toISOString()
                  .slice(0, 16)
              );
            }
          }
        } catch (err) {
          console.error("Failed to load blog article:", err);
        } finally {
          setLoading(false);
        }
      }
    }
    loadBlog();
  }, [editId]);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const data = {
      title,
      slug,
      content,
      featuredImage,
      status: status as any,
      publishDate: publishDate || null,
      categoryIds: [],
      tagIds: [],
      seoSetting: {
        seoTitle: `${title} - Pack Movies Hub Blog`,
        seoDescription: `${title} article review and notes by Pack Movies Hub.`,
      },
    };

    try {
      if (editId) {
        await updateBlog(editId, data);
      } else {
        await createBlog(data);
      }
      router.push("/admin/blogs");
      router.refresh();
    } catch (err: any) {
      console.error("Submission error:", err);
      const errMsg = err?.message || "An unknown error occurred during submission.";
      alert(`Submission Error: ${errMsg}`);
    }
  };

  const sunEditorOptions = {
    buttonList: [
      ["undo", "redo"],
      ["font", "fontSize", "formatBlock"],
      ["paragraphStyle", "blockquote"],
      ["bold", "underline", "italic", "strike", "subscript", "superscript"],
      ["fontColor", "hiliteColor", "textStyle"],
      ["removeFormat"],
      ["outdent", "indent"],
      ["align", "horizontalRule", "list", "lineHeight"],
      ["table", "link", "image", "video"],
      ["fullScreen", "showBlocks", "codeView"],
      ["preview"]
    ],
    defaultTag: "p",
    showPathLabel: false,
    minHeight: "420px",
    height: "auto",
    placeholder: "Write your premium cinema article here... HTML tags, images, videos, links, and tables are fully supported!"
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-stone-400 text-xs">
        <Film className="w-10 h-10 text-gold animate-spin mb-4" />
        <span>Loading Blog Details...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
        <Link href="/admin" className="hover:text-gold">Admin</Link>
        <span>/</span>
        <Link href="/admin/blogs" className="hover:text-gold">Blogs</Link>
        <span>/</span>
        <span className="text-white font-medium">{editId ? "Edit" : "Compose"} Post</span>
      </div>

      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/blogs">
            <Button variant="outline" size="icon" className="rounded-full h-8 w-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight text-glow">
            {editId ? "Edit blog article" : "Compose Cinema Article"}
          </h1>
        </div>
      </div>

      {/* Editor Form */}
      <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Title, Content (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 bg-secondary/15 border-border/40 space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-300 uppercase">Article Title</label>
              <Input 
                name="title" 
                required 
                placeholder="e.g. Why Dune 2 is a cinematographic masterpiece" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300 uppercase">Slug</label>
                <Input 
                  name="slug" 
                  required 
                  placeholder="e.g. why-dune-2-is-a-masterpiece" 
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <ImageUpload value={featuredImage} onChange={setFeaturedImage} label="Featured Image" folder="blogs" />
                <input type="hidden" name="featuredImage" value={featuredImage} />
              </div>
            </div>

            {/* Premium Rich Text HTML Editor */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-stone-300 uppercase">Content (HTML Editor)</label>
              <div className="text-stone-200">
                <SunEditor 
                  setContents={content} 
                  onChange={setContent} 
                  setOptions={sunEditorOptions}
                />
              </div>
              <input type="hidden" name="content" value={content} />
            </div>
          </Card>
        </div>

        {/* Right Column: Status & scheduling settings (1/3 width) */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 bg-secondary/15 border-border/40 space-y-6">
            
            {/* Status selection */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider">Publish Status</h4>
              <select
                name="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full bg-secondary border border-border rounded-md p-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="SCHEDULED">SCHEDULED</option>
              </select>
            </div>

            {/* Schedule Date */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gold" /> Publish / Schedule Date
              </h4>
              <Input 
                name="publishDate" 
                type="datetime-local" 
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
              />
            </div>

            {/* Form actions */}
            <div className="pt-4 border-t border-border/20 space-y-2">
              <Button type="submit" variant="primary" className="w-full justify-center gap-1.5 font-bold text-stone-900">
                <Save className="w-4.5 h-4.5 text-stone-900" /> Save Article
              </Button>
              <Link href="/admin/blogs" className="block w-full">
                <Button type="button" variant="secondary" className="w-full justify-center">
                  Cancel
                </Button>
              </Link>
            </div>

          </Card>
        </div>

      </form>
    </div>
  );
}
