"use server";

import { db } from "@/lib/db";
import { movieFormSchema } from "@/schemas/movie.schema";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createAuditLog } from "@/lib/audit";

async function checkAdminOrEditor() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes((session.user as any).role)) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !["SUPER_ADMIN", "ADMIN"].includes((session.user as any).role)) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

function formatZodError(err: any): Error {
  const issues = err?.issues || err?.errors;
  if (Array.isArray(issues) && issues.length > 0) {
    const issue = issues[0];
    const fieldName = issue.path && issue.path.length > 0 ? issue.path.join(".") : "Field";
    return new Error(`${fieldName}: ${issue.message}`);
  }
  return err instanceof Error ? err : new Error(String(err));
}

export async function createMovie(rawInput: any) {
  const user = await checkAdminOrEditor();
  let parsed: any;
  try {
    parsed = movieFormSchema.parse(rawInput);
  } catch (err: any) {
    throw formatZodError(err);
  }

  // Build the data object
  const {
    genreIds,
    categoryIds,
    actorIds,
    directorIds,
    writerIds,
    downloadLinks,
    seoSetting,
    countryId,
    languageId,
    studioId,
    ...movieData
  } = parsed;

  // Create SeoSetting first if provided
  let createdSeoId: string | undefined = undefined;
  if (seoSetting) {
    const seo = await db.seoSetting.create({
      data: seoSetting,
    });
    createdSeoId = seo.id;
  }

  const movie = await db.movie.create({
    data: {
      ...movieData,
      backdropUrl: movieData.posterUrl,
      countryId: countryId || null,
      languageId: languageId || null,
      studioId: studioId || null,
      seoSettingId: createdSeoId || null,
      genres: {
        connect: genreIds.map((id: string) => ({ id })),
      },
      categories: {
        connect: categoryIds.map((id: string) => ({ id })),
      },
      actors: {
        connect: actorIds.map((id: string) => ({ id })),
      },
      directors: {
        connect: directorIds.map((id: string) => ({ id })),
      },
      writers: {
        connect: writerIds.map((id: string) => ({ id })),
      },
      downloadLinks: {
        create: downloadLinks,
      },
    },
  });

  // Log action
  await createAuditLog({
    user,
    action: "CREATE_MOVIE",
    details: `Created movie: ${movie.title} (ID: ${movie.id})`,
  });

  revalidatePath("/");
  revalidatePath("/movies");
  return { success: true, movie };
}

export async function updateMovie(id: string, rawInput: any) {
  const user = await checkAdmin();
  let parsed: any;
  try {
    parsed = movieFormSchema.parse(rawInput);
  } catch (err: any) {
    throw formatZodError(err);
  }

  const {
    genreIds,
    categoryIds,
    actorIds,
    directorIds,
    writerIds,
    downloadLinks,
    seoSetting,
    countryId,
    languageId,
    studioId,
    ...movieData
  } = parsed;

  const existingMovie = await db.movie.findUnique({
    where: { id },
    include: { downloadLinks: true, seoSetting: true },
  });

  if (!existingMovie) {
    throw new Error("Movie not found");
  }

  // Update or Create SEO settings
  let seoId = existingMovie.seoSettingId;
  if (seoSetting) {
    if (seoId) {
      await db.seoSetting.update({
        where: { id: seoId },
        data: seoSetting,
      });
    } else {
      const seo = await db.seoSetting.create({
        data: seoSetting,
      });
      seoId = seo.id;
    }
  }

  // Delete previous download links and recreate
  await db.downloadLink.deleteMany({
    where: { movieId: id },
  });

  // Update relations
  const movie = await db.movie.update({
    where: { id },
    data: {
      ...movieData,
      backdropUrl: movieData.posterUrl,
      countryId: countryId || null,
      languageId: languageId || null,
      studioId: studioId || null,
      seoSettingId: seoId || null,
      genres: {
        set: [],
        connect: genreIds.map((id: string) => ({ id })),
      },
      categories: {
        set: [],
        connect: categoryIds.map((id: string) => ({ id })),
      },
      actors: {
        set: [],
        connect: actorIds.map((id: string) => ({ id })),
      },
      directors: {
        set: [],
        connect: directorIds.map((id: string) => ({ id })),
      },
      writers: {
        set: [],
        connect: writerIds.map((id: string) => ({ id })),
      },
      downloadLinks: {
        create: downloadLinks,
      },
    },
  });

  await createAuditLog({
    user,
    action: "UPDATE_MOVIE",
    details: `Updated movie: ${movie.title} (ID: ${movie.id})`,
  });

  revalidatePath("/");
  revalidatePath(`/movies/${movie.slug}`);
  revalidatePath("/admin/movies");
  return { success: true, movie };
}

export async function deleteMovie(id: string) {
  const user = await checkAdmin();
  const movie = await db.movie.findUnique({
    where: { id },
  });

  if (!movie) {
    throw new Error("Movie not found");
  }

  await db.movie.delete({
    where: { id },
  });

  if (movie.seoSettingId) {
    await db.seoSetting.delete({
      where: { id: movie.seoSettingId },
    });
  }

  await createAuditLog({
    user,
    action: "DELETE_MOVIE",
    details: `Deleted movie: ${movie.title} (ID: ${movie.id})`,
  });

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath("/admin/movies");
  return { success: true };
}

export async function toggleMovieFeature(id: string, type: "featured" | "trending" | "recommended" | "editorsChoice") {
  const user = await checkAdmin();
  const movie = await db.movie.findUnique({ where: { id } });

  if (!movie) {
    throw new Error("Movie not found");
  }

  const updatedValue = !movie[type];

  const updatedMovie = await db.movie.update({
    where: { id },
    data: {
      [type]: updatedValue,
    },
  });

  await createAuditLog({
    user,
    action: "TOGGLE_FEATURE",
    details: `Toggled ${type} to ${updatedValue} for: ${movie.title}`,
  });

  revalidatePath("/");
  revalidatePath(`/movies/${movie.slug}`);
  return { success: true, movie: updatedMovie };
}

export async function getMovieFormMetadata() {
  try {
    const genres = await db.genre.findMany({ select: { id: true, name: true } });
    const categories = await db.movieCategory.findMany({ select: { id: true, name: true } });
    const languages = await db.language.findMany({ select: { id: true, name: true } });
    return { genres, categories, languages };
  } catch (error) {
    console.error("Failed to fetch form metadata:", error);
    return { genres: [], categories: [], languages: [] };
  }
}

export async function getMovieForEdit(id: string) {
  try {
    const movie = await db.movie.findUnique({
      where: { id },
      include: {
        genres: { select: { id: true } },
        categories: { select: { id: true } },
        downloadLinks: true,
      },
    });
    return movie;
  } catch (error) {
    console.error("Failed to fetch movie for edit:", error);
    return null;
  }
}
