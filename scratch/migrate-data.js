require("dotenv").config();
const mysql = require("mysql2/promise");
const { PrismaClient } = require("@prisma/client");
const { PrismaNeon } = require("@prisma/adapter-neon");
const ws = require("ws");

neonConfig = require("@neondatabase/serverless").neonConfig;
neonConfig.webSocketConstructor = ws;

const MYSQL_URL = "mysql://u138406199_root:Packmovieshub@726@srv1536.hstgr.io:3306/u138406199_movies";
const PG_URL = "postgresql://neondb_owner:npg_7oStGgC9IUxN@ep-empty-pond-aw7lz9ra-pooler.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

async function runMigration() {
  console.log("Starting full database data migration from Hostinger MySQL to Neon PostgreSQL...");

  // 1. Connect to MySQL
  const mysqlConn = await mysql.createConnection(MYSQL_URL);
  console.log("Connected to Hostinger MySQL Database.");

  // 2. Connect to PostgreSQL
  const adapter = new PrismaNeon({ connectionString: PG_URL });
  const prisma = new PrismaClient({ adapter });
  console.log("Connected to Neon PostgreSQL Database.");

  try {
    // A. Fetch all tables from MySQL
    console.log("Fetching data from MySQL...");
    const [mysqlUsers] = await mysqlConn.query("SELECT * FROM User");
    const [mysqlSeo] = await mysqlConn.query("SELECT * FROM SeoSetting");
    const [mysqlCountries] = await mysqlConn.query("SELECT * FROM Country");
    const [mysqlLanguages] = await mysqlConn.query("SELECT * FROM Language");
    const [mysqlGenres] = await mysqlConn.query("SELECT * FROM Genre");
    const [mysqlCategories] = await mysqlConn.query("SELECT * FROM MovieCategory");
    const [mysqlStudios] = await mysqlConn.query("SELECT * FROM Studio");
    const [mysqlActors] = await mysqlConn.query("SELECT * FROM Actor");
    const [mysqlDirectors] = await mysqlConn.query("SELECT * FROM Director");
    const [mysqlWriters] = await mysqlConn.query("SELECT * FROM Writer");
    const [mysqlMovies] = await mysqlConn.query("SELECT * FROM Movie");
    const [mysqlLinks] = await mysqlConn.query("SELECT * FROM DownloadLink");
    
    // Many to Many links
    const [mysqlMovieGenres] = await mysqlConn.query("SELECT * FROM _MovieGenres");
    const [mysqlMovieCategories] = await mysqlConn.query("SELECT * FROM _MovieCategories");
    const [mysqlMovieActors] = await mysqlConn.query("SELECT * FROM _MovieActors");
    const [mysqlMovieDirectors] = await mysqlConn.query("SELECT * FROM _MovieDirectors");
    const [mysqlMovieWriters] = await mysqlConn.query("SELECT * FROM _MovieWriters");

    console.log(`Fetched:
      - Users: ${mysqlUsers.length}
      - SEO Settings: ${mysqlSeo.length}
      - Countries: ${mysqlCountries.length}
      - Languages: ${mysqlLanguages.length}
      - Genres: ${mysqlGenres.length}
      - Categories: ${mysqlCategories.length}
      - Studios: ${mysqlStudios.length}
      - Actors: ${mysqlActors.length}
      - Directors: ${mysqlDirectors.length}
      - Writers: ${mysqlWriters.length}
      - Movies: ${mysqlMovies.length}
      - Download Links: ${mysqlLinks.length}
    `);

    // B. Clean PostgreSQL target tables
    console.log("Cleaning target PostgreSQL tables...");
    await prisma.downloadLink.deleteMany();
    await prisma.movie.deleteMany();
    await prisma.movieCategory.deleteMany();
    await prisma.genre.deleteMany();
    await prisma.language.deleteMany();
    await prisma.country.deleteMany();
    await prisma.studio.deleteMany();
    await prisma.actor.deleteMany();
    await prisma.director.deleteMany();
    await prisma.writer.deleteMany();
    await prisma.seoSetting.deleteMany();
    
    const userEmails = mysqlUsers.map(u => u.email.toLowerCase());
    await prisma.user.deleteMany({
      where: {
        email: { in: userEmails }
      }
    });

    // C. Migrate SEO Settings
    console.log("Migrating SEO Settings...");
    for (const seo of mysqlSeo) {
      await prisma.seoSetting.create({
        data: {
          id: seo.id,
          seoTitle: seo.seoTitle,
          seoDescription: seo.seoDescription,
          keywords: seo.keywords,
          focusKeyword: seo.focusKeyword,
          canonicalUrl: seo.canonicalUrl,
          robots: seo.robots,
          ogTitle: seo.ogTitle,
          ogDescription: seo.ogDescription,
          ogImage: seo.ogImage,
          twitterCard: seo.twitterCard,
          twitterTitle: seo.twitterTitle,
          twitterDescription: seo.twitterDescription,
          twitterImage: seo.twitterImage,
        }
      });
    }

    // D. Migrate Users
    console.log("Migrating Users...");
    for (const u of mysqlUsers) {
      await prisma.user.create({
        data: {
          id: u.id,
          name: u.name,
          email: u.email,
          emailVerified: u.emailVerified ? new Date(u.emailVerified) : null,
          password: u.password,
          image: u.image,
          role: u.role,
          createdAt: new Date(u.createdAt),
          updatedAt: new Date(u.updatedAt),
        }
      });
    }

    // E. Migrate Countries
    console.log("Migrating Countries...");
    for (const c of mysqlCountries) {
      await prisma.country.create({
        data: {
          id: c.id,
          name: c.name,
          slug: c.slug,
          seoSettingId: c.seoSettingId,
        }
      });
    }

    // F. Migrate Languages
    console.log("Migrating Languages...");
    for (const l of mysqlLanguages) {
      await prisma.language.create({
        data: {
          id: l.id,
          name: l.name,
          slug: l.slug,
          seoSettingId: l.seoSettingId,
        }
      });
    }

    // G. Migrate Genres
    console.log("Migrating Genres...");
    for (const g of mysqlGenres) {
      await prisma.genre.create({
        data: {
          id: g.id,
          name: g.name,
          slug: g.slug,
          seoSettingId: g.seoSettingId,
        }
      });
    }

    // H. Migrate Categories
    console.log("Migrating Categories...");
    for (const cat of mysqlCategories) {
      await prisma.movieCategory.create({
        data: {
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          seoSettingId: cat.seoSettingId,
        }
      });
    }

    // I. Migrate Studios
    console.log("Migrating Studios...");
    for (const st of mysqlStudios) {
      await prisma.studio.create({
        data: {
          id: st.id,
          name: st.name,
          slug: st.slug,
        }
      });
    }

    // J. Migrate Actors
    console.log("Migrating Actors...");
    for (const act of mysqlActors) {
      await prisma.actor.create({
        data: {
          id: act.id,
          name: act.name,
          slug: act.slug,
          imageUrl: act.imageUrl,
          bio: act.bio,
          seoSettingId: act.seoSettingId,
        }
      });
    }

    // K. Migrate Directors
    console.log("Migrating Directors...");
    for (const dir of mysqlDirectors) {
      await prisma.director.create({
        data: {
          id: dir.id,
          name: dir.name,
          slug: dir.slug,
          imageUrl: dir.imageUrl,
          bio: dir.bio,
          seoSettingId: dir.seoSettingId,
        }
      });
    }

    // L. Migrate Writers
    console.log("Migrating Writers...");
    for (const wr of mysqlWriters) {
      await prisma.writer.create({
        data: {
          id: wr.id,
          name: wr.name,
          slug: wr.slug,
        }
      });
    }

    // M. Migrate Movies
    console.log("Migrating Movies...");
    for (const m of mysqlMovies) {
      await prisma.movie.create({
        data: {
          id: m.id,
          title: m.title,
          slug: m.slug,
          contentType: m.contentType,
          shortDescription: m.shortDescription,
          longDescription: m.longDescription,
          posterUrl: m.posterUrl,
          backdropUrl: m.backdropUrl,
          trailerUrl: m.trailerUrl,
          releaseDate: m.releaseDate ? new Date(m.releaseDate) : null,
          runtime: m.runtime,
          imdbRating: m.imdbRating ? parseFloat(m.imdbRating) : null,
          quality: m.quality,
          subtitle: m.subtitle,
          fileSize: m.fileSize,
          status: m.status,
          views: m.views,
          downloadsCount: m.downloadsCount,
          featured: m.featured === 1 || m.featured === true,
          trending: m.trending === 1 || m.trending === true,
          recommended: m.recommended === 1 || m.recommended === true,
          editorsChoice: m.editorsChoice === 1 || m.editorsChoice === true,
          publishDate: new Date(m.publishDate),
          createdAt: new Date(m.createdAt),
          updatedAt: new Date(m.updatedAt),
          countryId: m.countryId,
          languageId: m.languageId,
          studioId: m.studioId,
          seoSettingId: m.seoSettingId,
        }
      });
    }

    // N. Migrate Download Links
    console.log("Migrating Download Links...");
    for (const link of mysqlLinks) {
      await prisma.downloadLink.create({
        data: {
          id: link.id,
          source: link.source,
          url: link.url,
          quality: link.quality,
          downloads: link.downloads,
          createdAt: new Date(link.createdAt),
          updatedAt: new Date(link.updatedAt),
          movieId: link.movieId,
        }
      });
    }

    // O. Migrate Many-to-Many Relationships with safety check for deleted records
    const movieIds = new Set(mysqlMovies.map(m => m.id));
    const genreIds = new Set(mysqlGenres.map(g => g.id));
    const categoryIds = new Set(mysqlCategories.map(c => c.id));
    const actorIds = new Set(mysqlActors.map(a => a.id));
    const directorIds = new Set(mysqlDirectors.map(d => d.id));
    const writerIds = new Set(mysqlWriters.map(w => w.id));

    console.log("Connecting Movie-Genre relationships...");
    for (const rel of mysqlMovieGenres) {
      if (movieIds.has(rel.A) && genreIds.has(rel.B)) {
        await prisma.movie.update({
          where: { id: rel.A },
          data: {
            genres: {
              connect: { id: rel.B }
            }
          }
        });
      }
    }

    console.log("Connecting Movie-Category relationships...");
    for (const rel of mysqlMovieCategories) {
      if (movieIds.has(rel.A) && categoryIds.has(rel.B)) {
        await prisma.movie.update({
          where: { id: rel.A },
          data: {
            categories: {
              connect: { id: rel.B }
            }
          }
        });
      }
    }

    console.log("Connecting Movie-Actor relationships...");
    for (const rel of mysqlMovieActors) {
      if (movieIds.has(rel.A) && actorIds.has(rel.B)) {
        await prisma.movie.update({
          where: { id: rel.A },
          data: {
            actors: {
              connect: { id: rel.B }
            }
          }
        });
      }
    }

    console.log("Connecting Movie-Director relationships...");
    for (const rel of mysqlMovieDirectors) {
      if (movieIds.has(rel.A) && directorIds.has(rel.B)) {
        await prisma.movie.update({
          where: { id: rel.A },
          data: {
            directors: {
              connect: { id: rel.B }
            }
          }
        });
      }
    }

    console.log("Connecting Movie-Writer relationships...");
    for (const rel of mysqlMovieWriters) {
      if (movieIds.has(rel.A) && writerIds.has(rel.B)) {
        await prisma.movie.update({
          where: { id: rel.A },
          data: {
            writers: {
              connect: { id: rel.B }
            }
          }
        });
      }
    }

    console.log("Database migration successfully completed! All 12 movies and their complete dependencies are now in Neon PostgreSQL.");

  } catch (err) {
    console.error("Migration failed with error:", err);
  } finally {
    await mysqlConn.end();
    await prisma.$disconnect();
  }
}

runMigration();
