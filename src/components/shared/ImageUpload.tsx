"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Upload, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  label?: string;
}

export function ImageUpload({ value, onChange, folder = "movies_portal", label = "Upload Image" }: ImageUploadProps) {
  const [loading, setLoading] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "success" | "error">("idle");
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setStatus("idle");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    try {
      const response = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      if (data.url) {
        onChange(data.url);
        setStatus("success");
      } else {
        throw new Error("No URL returned");
      }
    } catch (err) {
      console.error(err);
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      {label && <label className="text-xs font-bold text-stone-300 uppercase block">{label}</label>}
      
      {value ? (
        <div className="relative group w-full h-36 rounded-lg overflow-hidden border border-border/60 bg-stone-950/80">
          <img
            src={value}
            alt={label}
            className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
          />
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="text-xs border-white text-white hover:bg-white hover:text-black font-bold"
            >
              Change Image
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => {
                onChange("");
                setStatus("idle");
              }}
              className="text-xs font-bold"
            >
              Remove
            </Button>
          </div>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleUpload}
            className="hidden"
          />
        </div>
      ) : (
        <div className="flex gap-3 items-center">
          <Input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste image URL or upload..."
            className="flex-1 text-xs"
          />
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="shrink-0 gap-1.5 h-10 border-border/80"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin text-gold" />
            ) : (
              <Upload className="w-4 h-4 text-gold/80" />
            )}
            Upload
          </Button>
        </div>
      )}

      {/* Upload result alert message logs */}
      {status === "success" && (
        <p className="text-[10px] text-emerald-500 flex items-center gap-1 font-semibold">
          <CheckCircle className="w-3.5 h-3.5" /> Uploaded to Cloudinary successfully!
        </p>
      )}
      {status === "error" && (
        <p className="text-[10px] text-red-500 flex items-center gap-1 font-semibold">
          <AlertCircle className="w-3.5 h-3.5" /> Cloudinary credentials invalid or connection failed.
        </p>
      )}
    </div>
  );
}
