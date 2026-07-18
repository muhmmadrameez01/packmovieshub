import { z } from "zod";
import { seoSettingSchema } from "./movie.schema";

export const blogFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  content: z.string().min(1, "Blog content is required"),
  featuredImage: z.string().min(1, "Featured image URL is required"),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]).default("DRAFT"),
  publishDate: z.string().optional().nullable().transform((val) => val ? new Date(val) : new Date()),
  categoryIds: z.array(z.string()).default([]),
  tagIds: z.array(z.string()).default([]),
  seoSetting: seoSettingSchema.optional().nullable(),
});
export type BlogFormInput = z.infer<typeof blogFormSchema>;
