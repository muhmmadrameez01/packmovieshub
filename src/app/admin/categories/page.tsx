import * as React from "react";
import { db } from "@/lib/db";
import { createMovieCategory, deleteMovieCategory } from "@/actions/categories";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { FolderPlus, Trash2, ShieldCheck, Tag } from "lucide-react";
import Link from "next/link";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

async function getCategories() {
  try {
    const list = await db.movieCategory.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { movies: true },
        },
      },
    });
    return { list, isFallback: false };
  } catch (err) {
    return {
      list: [
        { id: "cat-1", name: "Bollywood Movies", slug: "bollywood-movies", _count: { movies: 12 } },
        { id: "cat-2", name: "Hollywood Movies", slug: "hollywood-movies", _count: { movies: 24 } },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminCategoriesPage() {
  const { list, isFallback } = await getCategories();

  // Create handler
  const handleCreate = async (formData: FormData) => {
    "use server";
    await createMovieCategory(formData);
  };

  // Delete handler
  const handleDelete = async (formData: FormData) => {
    "use server";
    const id = formData.get("id") as string;
    await deleteMovieCategory(id);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white uppercase border-l-4 border-gold pl-3">
          Dynamic Categories Manager
        </h1>
        <p className="text-sm text-stone-400 mt-1 pl-4">
          Add, edit, or remove movie categories. Changes populate the home page category bar automatically.
        </p>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock categories. Connect your database to activate live CRUD actions.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Create Form */}
        <Card className="lg:col-span-1 p-6 bg-secondary/15 border-border/40 h-fit space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/20 pb-3">
            <FolderPlus className="w-4.5 h-4.5 text-gold" /> Create Category
          </h3>
          
          <form action={handleCreate} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-300 uppercase">Category Name</label>
              <Input name="name" required placeholder="e.g. South Indian Dubbed" className="text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-300 uppercase">Slug URL</label>
              <Input name="slug" required placeholder="e.g. south-indian-dubbed" className="text-xs" />
            </div>
            <Button type="submit" variant="primary" className="w-full font-bold text-stone-900 text-xs">
              + Save Category
            </Button>
          </form>
        </Card>

        {/* Right Column: Listing Table */}
        <Card className="lg:col-span-2 p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/20 pb-3">
            <Tag className="w-4.5 h-4.5 text-gold" /> Current Categories
          </h3>

          <div className="space-y-3">
            {list.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between p-3.5 bg-secondary/20 rounded-xl border border-border/20 hover:border-gold/25 transition-colors">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-stone-200">{cat.name}</span>
                    <Badge variant="secondary" className="text-[9px] py-0 px-1.5 font-semibold">
                      {cat._count.movies} items
                    </Badge>
                  </div>
                  <p className="text-[10px] text-stone-500 font-mono">slug: {cat.slug}</p>
                </div>

                <form action={handleDelete}>
                  <input type="hidden" name="id" value={cat.id} />
                  <Button type="submit" variant="ghost" size="icon" className="text-red-400 hover:text-red-500 hover:bg-red-500/10">
                    <Trash2 className="w-4.5 h-4.5" />
                  </Button>
                </form>
              </div>
            ))}

            {list.length === 0 && (
              <p className="text-xs text-stone-500 text-center py-8">
                No categories created yet. Use the sidebar to create one.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
