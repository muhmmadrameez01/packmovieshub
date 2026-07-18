"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createMovie, updateMovie, getMovieFormMetadata, getMovieForEdit } from "@/actions/movies";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Plus, Trash2, ArrowLeft, Save, Film, Globe, Tag, FolderOpen, Calendar } from "lucide-react";
import Link from "next/link";
import { ImageUpload } from "@/components/shared/ImageUpload";
import dynamic from "next/dynamic";
import "suneditor/dist/css/suneditor.min.css";

const SunEditor = dynamic(() => import("suneditor-react"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center p-12 border border-border/40 rounded-lg bg-input text-stone-400 text-xs">
      <Film className="w-6 h-6 text-gold animate-spin mb-2" />
      <span>Loading Text Editor...</span>
    </div>
  ),
});

export default function MovieFormPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  
  const [posterUrl, setPosterUrl] = React.useState("");
  const [backdropUrl, setBackdropUrl] = React.useState("");
  const [downloadLinks, setDownloadLinks] = React.useState<{ source: string; url: string; quality?: string; isPack?: boolean }[]>([
    { source: "Google Drive", url: "", isPack: false },
  ]);

  const [selectedGenres, setSelectedGenres] = React.useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [selectedLanguage, setSelectedLanguage] = React.useState<string>("");

  const [availableGenres, setAvailableGenres] = React.useState<{ id: string; name: string }[]>([]);
  const [availableCategories, setAvailableCategories] = React.useState<{ id: string; name: string }[]>([]);
  const [availableLanguages, setAvailableLanguages] = React.useState<{ id: string; name: string }[]>([]);
  const [movie, setMovie] = React.useState<any>(null);
  const [longDescription, setLongDescription] = React.useState("");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const meta = await getMovieFormMetadata();
        setAvailableGenres(meta.genres);
        setAvailableCategories(meta.categories);
        setAvailableLanguages(meta.languages);

        if (editId) {
          const existing = await getMovieForEdit(editId);
          if (existing) {
            setMovie(existing);
            setPosterUrl(existing.posterUrl || "");
            setBackdropUrl(existing.backdropUrl || "");
            setDownloadLinks(
              existing.downloadLinks && existing.downloadLinks.length > 0
                ? existing.downloadLinks.map((link) => ({
                    source: link.source,
                    url: link.url,
                    quality: link.quality ?? undefined,
                    isPack: link.isPack ?? false,
                  }))
                : [{ source: "Google Drive", url: "", isPack: false }]
            );
            setSelectedGenres(existing.genres.map((g: any) => g.id));
            setSelectedCategories(existing.categories.map((c: any) => c.id));
            setSelectedLanguage(existing.languageId || "");
            setLongDescription(existing.longDescription || "");
          }
        }
      } catch (err) {
        console.error("Failed to load movie form options:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [editId]);

  const handleAddLink = () => {
    setDownloadLinks([...downloadLinks, { source: "Direct Server Link", url: "", isPack: false }]);
  };

  const handleRemoveLink = (index: number) => {
    const updated = downloadLinks.filter((_, i) => i !== index);
    setDownloadLinks(updated.length > 0 ? updated : [{ source: "Google Drive", url: "", isPack: false }]);
  };

  const handleLinkChange = (index: number, key: string, val: any) => {
    const updated = [...downloadLinks];
    updated[index] = { ...updated[index], [key]: val };
    setDownloadLinks(updated);
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const cleanDownloadLinks = downloadLinks
      .map(link => ({
        source: link.source.trim(),
        url: link.url.trim(),
        quality: link.quality ? link.quality.trim() : null,
        isPack: !!link.isPack
      }))
      .filter(link => link.url !== "");

    // Parse form values
    const data = {
      title: formData.get("title") as string,
      slug: formData.get("slug") as string,
      shortDescription: formData.get("shortDescription") as string,
      longDescription: longDescription,
      posterUrl: posterUrl,
      backdropUrl: backdropUrl,
      trailerUrl: formData.get("trailerUrl") as string || null,
      releaseDate: formData.get("releaseDate") as string || null,
      runtime: Number(formData.get("runtime")) || null,
      imdbRating: Number(formData.get("imdbRating")) || null,
      quality: formData.get("quality") as string || "HD",
      subtitle: formData.get("subtitle") as string || null,
      fileSize: formData.get("fileSize") as string || null,
      status: formData.get("status") as any || "DRAFT",
      publishDate: formData.get("publishDate") as string || null,
      featured: formData.get("featured") === "true",
      trending: formData.get("trending") === "true",
      recommended: formData.get("recommended") === "true",
      editorsChoice: formData.get("editorsChoice") === "true",
      genreIds: selectedGenres,
      categoryIds: selectedCategories,
      languageId: selectedLanguage || null,
      actorIds: [],
      directorIds: [],
      writerIds: [],
      downloadLinks: cleanDownloadLinks,
      seoSetting: {
        seoTitle: `${formData.get("title")} Download - Pack Movies Hub`,
        seoDescription: formData.get("shortDescription") as string,
      },
    };

    try {
      if (editId) {
        await updateMovie(editId, data);
      } else {
        await createMovie(data);
      }
      router.push("/admin/movies");
      router.refresh();
    } catch (err) {
      alert("Submission error: Make sure all database adapters and schema parameters match.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-stone-400 text-xs">
        <Film className="w-10 h-10 text-gold animate-spin mb-4" />
        <span>Loading Form Options & Details...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header breadcrumb row */}
      <div className="flex items-center space-x-3 text-xs text-muted-foreground">
        <Link href="/admin" className="hover:text-gold">Admin</Link>
        <span>/</span>
        <Link href="/admin/movies" className="hover:text-gold">Movies</Link>
        <span>/</span>
        <span className="text-white font-medium">{editId ? "Edit" : "New"} Entry</span>
      </div>

      {/* Title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/movies">
            <Button variant="outline" size="icon" className="rounded-full h-8 w-8">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-2xl font-black text-white uppercase tracking-tight text-glow">
            {editId ? "Edit Movie entry" : "Create New Movie"}
          </h1>
        </div>
      </div>

      <form key={movie ? movie.id : 'new'} onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Form details (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6 bg-secondary/15 border-border/40 space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-wider text-gold border-b border-border/20 pb-2">
              Metadata Properties
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300">Title</label>
                <Input name="title" required placeholder="e.g. Dune: Part Two" defaultValue={movie?.title || ""} />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300">Slug</label>
                <Input name="slug" required placeholder="e.g. dune-part-two" defaultValue={movie?.slug || ""} />
              </div>
              <div className="space-y-1">
                <ImageUpload value={posterUrl} onChange={setPosterUrl} label="Poster" folder="posters" />
                <input type="hidden" name="posterUrl" value={posterUrl} />
              </div>
              <div className="space-y-1">
                <ImageUpload value={backdropUrl} onChange={setBackdropUrl} label="Backdrop" folder="backdrops" />
                <input type="hidden" name="backdropUrl" value={backdropUrl} />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300">Trailer URL</label>
                <Input name="trailerUrl" placeholder="https://youtube.com/watch?v=..." defaultValue={movie?.trailerUrl || ""} />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300">Release Date</label>
                <Input 
                  name="releaseDate" 
                  type="date" 
                  defaultValue={movie?.releaseDate ? new Date(movie.releaseDate).toISOString().split('T')[0] : ""} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300">Runtime (minutes)</label>
                <Input name="runtime" type="number" placeholder="e.g. 166" defaultValue={movie?.runtime || ""} />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300">IMDb Rating</label>
                <Input name="imdbRating" type="number" step="0.1" placeholder="e.g. 8.6" defaultValue={movie?.imdbRating || ""} />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300">Dubbed/Subtitles text</label>
                <Input name="subtitle" placeholder="e.g. English, Spanish" defaultValue={movie?.subtitle || ""} />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-stone-300">File Download Size</label>
                <Input name="fileSize" placeholder="e.g. 2.4 GB" defaultValue={movie?.fileSize || ""} />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-300">Short Description</label>
              <textarea
                name="shortDescription"
                required
                maxLength={500}
                placeholder="Brief summary of the movie..."
                defaultValue={movie?.shortDescription || ""}
                className="w-full bg-input border border-border rounded-lg p-2.5 text-xs text-foreground focus:outline-none focus:border-gold placeholder:text-muted resize-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-bold text-stone-300">Detailed Synopsis</label>
              <div className="text-stone-200">
                <SunEditor 
                  setContents={longDescription} 
                  onChange={setLongDescription} 
                  setOptions={{
                    buttonList: [
                      ["undo", "redo"],
                      ["font", "fontSize", "formatBlock"],
                      ["bold", "underline", "italic", "strike"],
                      ["fontColor", "hiliteColor", "textStyle"],
                      ["removeFormat"],
                      ["align", "list", "lineHeight"],
                      ["table", "link", "image", "video"],
                      ["fullScreen", "codeView"]
                    ],
                    defaultTag: "p",
                    showPathLabel: false,
                    minHeight: "240px",
                    height: "auto",
                    placeholder: "Write detailed synopsis plot details here... HTML formatting, tables, images, and video links are fully supported!"
                  }}
                />
              </div>
              <input type="hidden" name="longDescription" value={longDescription} />
            </div>
          </Card>

          {/* Secure Download links */}
          <Card className="p-6 bg-secondary/15 border-border/40 space-y-4">
            <div className="flex items-center justify-between border-b border-border/20 pb-2">
              <h3 className="font-bold text-xs uppercase tracking-wider text-gold">
                Download Mirror Links
              </h3>
              <Button type="button" variant="outline" size="sm" onClick={handleAddLink} className="gap-1 text-[11px] py-1 h-7">
                <Plus className="w-3.5 h-3.5" /> Add Mirror
              </Button>
            </div>

            <div className="space-y-3">
              {downloadLinks.map((link, index) => (
                <div key={index} className="flex flex-col sm:flex-row gap-3 items-end sm:items-center">
                  <div className="w-full sm:w-1/4">
                    <Input
                      value={link.source}
                      onChange={(e) => handleLinkChange(index, "source", e.target.value)}
                      placeholder="e.g. Google Drive"
                    />
                  </div>
                  <div className="w-full sm:flex-1">
                    <Input
                      value={link.url}
                      onChange={(e) => handleLinkChange(index, "url", e.target.value)}
                      placeholder="Paste secure URL link..."
                    />
                  </div>
                  <div className="w-full sm:w-1/5">
                    <Input
                      value={link.quality || ""}
                      onChange={(e) => handleLinkChange(index, "quality", e.target.value)}
                      placeholder="e.g. 4K HDR"
                    />
                  </div>
                  <label className="flex items-center space-x-1 text-[10px] text-stone-300 cursor-pointer select-none shrink-0 mb-1 sm:mb-0">
                    <input
                      type="checkbox"
                      checked={!!link.isPack}
                      onChange={(e) => handleLinkChange(index, "isPack", e.target.checked)}
                      className="rounded text-gold focus:ring-gold"
                    />
                    <span>Full Pack</span>
                  </label>
                  {downloadLinks.length > 1 && (
                    <Button type="button" variant="danger" size="icon" onClick={() => handleRemoveLink(index)} className="shrink-0 h-10 w-10">
                      <Trash2 className="w-4 h-4 text-white" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Settings, publishing, features (1/3 width) */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 bg-secondary/15 border-border/40 space-y-6">
            
            {/* Status */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider">Publish Status</h4>
              <select
                name="status"
                defaultValue={movie?.status || "DRAFT"}
                className="w-full bg-secondary border border-border rounded-md p-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
                <option value="SCHEDULED">SCHEDULED</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </div>

            {/* Publish/Schedule Date & Time */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-gold/80" /> Publish/Schedule Date
              </h4>
              <Input
                name="publishDate"
                type="datetime-local"
                defaultValue={
                  movie?.publishDate 
                    ? new Date(new Date(movie.publishDate).getTime() - new Date().getTimezoneOffset() * 60000)
                        .toISOString()
                        .slice(0, 16) 
                    : new Date(new Date().getTime() - new Date().getTimezoneOffset() * 60000)
                        .toISOString()
                        .slice(0, 16)
                }
              />
              <p className="text-[10px] text-stone-400">
                Schedule a future date/time. The movie will remain hidden from visitors until then.
              </p>
            </div>

            {/* Video Resolution */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider">Default Quality Tag</h4>
              <select
                name="quality"
                defaultValue={movie?.quality || "1080p FHD"}
                className="w-full bg-secondary border border-border rounded-md p-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
              >
                <option value="4K UHD">4K UHD</option>
                <option value="1080p FHD">1080p FHD</option>
                <option value="720p HD">720p HD</option>
                <option value="CAMRip">CAMRip</option>
              </select>
            </div>

            {/* Dynamic Language Selection Dropdown */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-gold/80" /> Language
              </h4>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full bg-secondary border border-border rounded-md p-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
              >
                <option value="">Select Language...</option>
                {availableLanguages.map((lang) => (
                  <option key={lang.id} value={lang.id}>{lang.name}</option>
                ))}
              </select>
            </div>

            {/* Dynamic Categories Checklist */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-gold/80" /> Movie Categories
              </h4>
              <div className="grid grid-cols-1 gap-2 bg-secondary/20 border border-border/30 rounded-lg p-3 max-h-40 overflow-y-auto">
                {availableCategories.map((cat) => (
                  <label key={cat.id} className="flex items-center space-x-2 text-xs text-stone-300 cursor-pointer hover:text-white transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedCategories([...selectedCategories, cat.id]);
                        } else {
                          setSelectedCategories(selectedCategories.filter(id => id !== cat.id));
                        }
                      }}
                      className="rounded text-gold focus:ring-gold"
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
                {availableCategories.length === 0 && (
                  <div className="text-[10px] text-muted-foreground py-2 text-center">No categories found.</div>
                )}
              </div>
            </div>

            {/* Dynamic Genres Checklist */}
            <div className="space-y-2">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-gold/80" /> Genres Metas
              </h4>
              <div className="grid grid-cols-1 gap-2 bg-secondary/20 border border-border/30 rounded-lg p-3 max-h-40 overflow-y-auto">
                {availableGenres.map((g) => (
                  <label key={g.id} className="flex items-center space-x-2 text-xs text-stone-300 cursor-pointer hover:text-white transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedGenres.includes(g.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedGenres([...selectedGenres, g.id]);
                        } else {
                          setSelectedGenres(selectedGenres.filter(id => id !== g.id));
                        }
                      }}
                      className="rounded text-gold focus:ring-gold"
                    />
                    <span>{g.name}</span>
                  </label>
                ))}
                {availableGenres.length === 0 && (
                  <div className="text-[10px] text-muted-foreground py-2 text-center">No genres found.</div>
                )}
              </div>
            </div>

            {/* Feature Checkboxes */}
            <div className="space-y-4 pt-4 border-t border-border/20">
              <h4 className="text-[11px] font-bold text-stone-300 uppercase tracking-wider">Promotion Feathers</h4>
              
              <div className="flex items-center space-x-3">
                <input 
                  type="checkbox" 
                  name="featured" 
                  value="true" 
                  defaultChecked={movie?.featured}
                  className="w-4 h-4 rounded text-gold focus:ring-gold" 
                  id="feat-featured" 
                />
                <label htmlFor="feat-featured" className="text-xs text-stone-300 select-none cursor-pointer">Featured (Homepage Slider)</label>
              </div>

              <div className="flex items-center space-x-3">
                <input 
                  type="checkbox" 
                  name="trending" 
                  value="true" 
                  defaultChecked={movie?.trending}
                  className="w-4 h-4 rounded text-gold focus:ring-gold" 
                  id="feat-trending" 
                />
                <label htmlFor="feat-trending" className="text-xs text-stone-300 select-none cursor-pointer">Trending Movie Section</label>
              </div>

              <div className="flex items-center space-x-3">
                <input 
                  type="checkbox" 
                  name="recommended" 
                  value="true" 
                  defaultChecked={movie?.recommended}
                  className="w-4 h-4 rounded text-gold focus:ring-gold" 
                  id="feat-recommended" 
                />
                <label htmlFor="feat-recommended" className="text-xs text-stone-300 select-none cursor-pointer">Recommended Row</label>
              </div>

              <div className="flex items-center space-x-3">
                <input 
                  type="checkbox" 
                  name="editorsChoice" 
                  value="true" 
                  defaultChecked={movie?.editorsChoice}
                  className="w-4 h-4 rounded text-gold focus:ring-gold" 
                  id="feat-editors" 
                />
                <label htmlFor="feat-editors" className="text-xs text-stone-300 select-none cursor-pointer">Editor's Choice</label>
              </div>
            </div>

            {/* Form actions */}
            <div className="pt-4 border-t border-border/20 space-y-2">
              <Button type="submit" variant="primary" className="w-full justify-center gap-1.5 font-bold text-stone-900">
                <Save className="w-4.5 h-4.5 text-stone-900" /> Save Movie Entry
              </Button>
              <Link href="/admin/movies" className="block w-full">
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
