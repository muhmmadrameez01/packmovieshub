import * as React from "react";
import { db } from "@/lib/db";
import { createLanguage, deleteLanguage } from "@/actions/languages";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { FolderPlus, Trash2, Globe } from "lucide-react";

export const dynamic = "force-dynamic";

async function getLanguages() {
  try {
    const list = await db.language.findMany({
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
        { id: "l-1", name: "English", slug: "english", _count: { movies: 12 } },
        { id: "l-2", name: "Japanese", slug: "japanese", _count: { movies: 5 } },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminLanguagesPage() {
  const { list, isFallback } = await getLanguages();

  // Create language action
  const handleCreate = async (formData: FormData) => {
    "use server";
    await createLanguage(formData);
  };

  // Delete language action
  const handleDelete = async (formData: FormData) => {
    "use server";
    const id = formData.get("id") as string;
    await deleteLanguage(id);
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white uppercase border-l-4 border-gold pl-3">
          Languages Manager
        </h1>
        <p className="text-sm text-stone-400 mt-1 pl-4">
          Add or remove movie languages. Changes populate movie edit options and public filters.
        </p>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock languages. Connect your database to activate live CRUD actions.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Create Form */}
        <Card className="lg:col-span-1 p-6 bg-secondary/15 border-border/40 h-fit space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/20 pb-3">
            <FolderPlus className="w-4.5 h-4.5 text-gold" /> Create Language
          </h3>
          
          <form action={handleCreate} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-300 uppercase">Language Name</label>
              <Input name="name" required placeholder="e.g. English" className="text-xs" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-300 uppercase">Slug URL</label>
              <Input name="slug" required placeholder="e.g. english" className="text-xs" />
            </div>
            <Button type="submit" variant="primary" className="w-full font-bold text-stone-900 text-xs">
              + Save Language
            </Button>
          </form>
        </Card>

        {/* Right Column: Listing */}
        <Card className="lg:col-span-2 p-6 bg-secondary/10 border-border/40 space-y-4">
          <h3 className="font-bold text-sm text-white flex items-center gap-2 border-b border-border/20 pb-3">
            <Globe className="w-4.5 h-4.5 text-gold" /> Current Languages
          </h3>

          <div className="space-y-3">
            {list.map((lang) => (
              <div key={lang.id} className="flex items-center justify-between p-3.5 bg-secondary/20 rounded-xl border border-border/20 hover:border-gold/25 transition-colors">
                <div className="space-y-0.5">
                  <span className="font-bold text-xs text-stone-200">{lang.name}</span>
                  <span className="text-[10px] text-muted-foreground block font-mono">Slug: {lang.slug}</span>
                </div>

                <div className="flex items-center space-x-3">
                  <Badge variant="outline" className="text-[9px] font-bold">
                    {lang._count.movies} Movies
                  </Badge>
                  <form action={handleDelete}>
                    <input type="hidden" name="id" value={lang.id} />
                    <Button type="submit" variant="danger" size="icon" className="h-7.5 w-7.5 rounded-lg shrink-0">
                      <Trash2 className="w-3.5 h-3.5 text-white" />
                    </Button>
                  </form>
                </div>
              </div>
            ))}

            {list.length === 0 && (
              <div className="text-center text-xs text-muted py-8">
                No languages found. Create one to get started.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
