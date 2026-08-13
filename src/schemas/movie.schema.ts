import { z } from "zod";

export const downloadLinkSchema = z.object({
  source: z.string().min(1, "Source name is required"),
  url: z.string().url("Must be a valid URL"),
  quality: z.string().optional().nullable(),
  isPack: z.boolean().default(false).optional(),
});

export const seoSettingSchema = z.object({
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().max(500, "SEO Description must be under 500 chars").optional().nullable(),
  keywords: z.string().optional().nullable(),
  focusKeyword: z.string().optional().nullable(),
  canonicalUrl: z.string().optional().nullable(),
  robots: z.string().optional().nullable(),
  ogTitle: z.string().optional().nullable(),
  ogDescription: z.string().optional().nullable(),
  ogImage: z.string().optional().nullable(),
  twitterCard: z.string().optional().nullable(),
  twitterTitle: z.string().optional().nullable(),
  twitterDescription: z.string().optional().nullable(),
  twitterImage: z.string().optional().nullable(),
});

export const movieFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  shortDescription: z.string().max(500, "Short description must be under 500 characters").optional().default(""),
  longDescription: z.string().min(1, "Long description is required"),
  posterUrl: z.string().min(1, "Poster URL is required"),
  trailerUrl: z.string().optional().nullable(),
  releaseDate: z.string().optional().nullable().transform((val) => val ? new Date(val) : null),
  runtime: z.coerce.number().int().positive("Runtime must be a positive integer").optional().nullable(),
  imdbRating: z.preprocess((val) => {
    if (val === "" || val === null || val === undefined) return null;
    const num = Number(val);
    if (isNaN(num)) return null;
    if (num > 10 && num <= 100) return Number((num / 10).toFixed(1));
    if (num > 100) return 10;
    return num;
  }, z.number().min(0, "IMDb rating must be between 0 and 10").max(10, "IMDb rating must be between 0 and 10").optional().nullable()),
  quality: z.string().min(1, "Quality is required"),
  subtitle: z.string().optional().nullable(),
  fileSize: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED", "ARCHIVED"]).default("DRAFT"),
  publishDate: z.string().optional().nullable().transform((val) => val ? new Date(val) : undefined),
  featured: z.boolean().default(false),
  trending: z.boolean().default(false),
  recommended: z.boolean().default(false),
  editorsChoice: z.boolean().default(false),
  
  // Relations input (IDs or arrays of IDs)
  countryId: z.string().optional().nullable(),
  languageId: z.string().optional().nullable(),
  studioId: z.string().optional().nullable(),
  genreIds: z.array(z.string()).default([]),
  categoryIds: z.array(z.string()).default([]),
  actorIds: z.array(z.string()).default([]),
  directorIds: z.array(z.string()).default([]),
  writerIds: z.array(z.string()).default([]),
  
  // Nested links & SEO
  downloadLinks: z.array(downloadLinkSchema).default([]),
  seoSetting: seoSettingSchema.optional().nullable(),
});
export type MovieFormInput = z.infer<typeof movieFormSchema>;
