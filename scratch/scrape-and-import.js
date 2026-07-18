const https = require('https');
const { PrismaClient } = require('@prisma/client');
const { PrismaNeon } = require('@prisma/adapter-neon');
const { Pool, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');
const dotenv = require('dotenv');

dotenv.config();

neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function fetchHtml(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function cleanTitle(title, isTvShow) {
  let cleaned = title;
  const yearMatch = title.match(/^(.*?)\s+(\d{4})/);
  let year = 2026;
  if (yearMatch) {
    cleaned = yearMatch[1];
    year = parseInt(yearMatch[2]);
  }
  
  cleaned = cleaned.replace(/\b(NF|AMZN|Netflix|Amazon|WEB-DL|BluRay|BRRip|HDRip|DVDRip|UNCUT|Unrated|HDCam|HDTC|Cleaned|Dual Audio|Hindi|English|Tamil|Telugu|Punjabi|Org|Clean|Season\s*\d+|S\d+|Complete|Weekly Updates|Ep\s*\d+|Episode\s*\d+)\b/gi, '');
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  cleaned = cleaned.replace(/^[-\s:|]+|[ -\s:|]+$/g, '');
  
  return { title: cleaned, year };
}

function extractDetails(html, pageUrl) {
  const entryIndex = html.indexOf('post-single-content');
  let posterUrl = "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600";
  const galleryImages = [];
  
  if (entryIndex !== -1) {
    const contentHtml = html.substring(entryIndex, entryIndex + 25000);
    const imgRegex = /<img[^>]+src="([^"]+)"/g;
    let match;
    const foundImages = [];
    while ((match = imgRegex.exec(contentHtml)) !== null) {
      const src = match[1];
      if (!src.includes('Logo') && !src.includes('social') && !src.includes('logo') && !src.includes('base64')) {
        foundImages.push(src);
      }
    }
    if (foundImages.length > 0) {
      posterUrl = foundImages[0];
      for (let i = 1; i < Math.min(foundImages.length, 5); i++) {
        galleryImages.push(foundImages[i]);
      }
    }
  }

  let shortDescription = "Plot summary and download links for the movie.";
  let longDescription = "<p>Full details, screenshots, and mirror download links are listed below.</p>";
  
  const storylineMatch = html.match(/(?:Storyline|Plot|Synopsis|About Movie):?<\/h[1-6]>([\s\S]*?)<\/p>/i) ||
                         html.match(/(?:Storyline|Plot|Synopsis|About Movie):?<\/strong>([\s\S]*?)<\/p>/i);
  if (storylineMatch) {
    const cleanText = storylineMatch[1].replace(/<[^>]*>/g, '').trim();
    if (cleanText.length > 20) {
      shortDescription = cleanText.substring(0, 180) + "...";
      longDescription = `<p>${cleanText}</p>`;
    }
  } else {
    const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/g;
    let match;
    const paragraphs = [];
    while ((match = pRegex.exec(html)) !== null) {
      const text = match[1].replace(/<[^>]*>/g, '').trim();
      if (text.length > 120 && !text.includes('Download') && !text.includes('Link') && !text.includes('Watch')) {
        paragraphs.push(text);
      }
    }
    if (paragraphs.length > 0) {
      shortDescription = paragraphs[0].substring(0, 180) + "...";
      longDescription = paragraphs.map(p => `<p>${p}</p>`).join('\n');
    }
  }

  const downloadLinks = [];
  const linkRegex = /<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  let linkMatch;
  while ((linkMatch = linkRegex.exec(html)) !== null) {
    const href = linkMatch[1];
    const text = linkMatch[2].replace(/<[^>]*>/g, '').trim();
    
    if (href.includes('secure.linkszilla.top') || href.includes('link') || href.includes('vcloud') || href.includes('drive') || href.includes('download')) {
      let quality = "1080p";
      if (text.includes('720p')) quality = "720p";
      else if (text.includes('480p')) quality = "480p";
      else if (text.includes('4K') || text.includes('2160p')) quality = "4K UHD";
      else if (text.includes('1080p')) quality = "1080p";
      
      const source = text.split('-')[0].replace(/Download\s*in/i, '').trim() || "Download Mirror";
      
      downloadLinks.push({
        source: source || "Download Mirror",
        url: href,
        quality: quality
      });
    }
  }

  return { posterUrl, galleryImages, shortDescription, longDescription, downloadLinks };
}

async function main() {
  console.log("Fetching home page...");
  const homeHtml = await fetchHtml('https://ssrmovies.luxe/');
  
  const regex = /<h2[^>]*>\s*<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g;
  let match;
  const items = [];
  while ((match = regex.exec(homeHtml)) !== null) {
    items.push({ url: match[1], rawTitle: match[2].trim() });
  }
  
  console.log(`Found ${items.length} items on home page.`);

  const movies = [];
  const tvShows = [];

  for (const item of items) {
    const titleLower = item.rawTitle.toLowerCase();
    const isTvShow = titleLower.includes('s01') || 
                     titleLower.includes('s02') || 
                     titleLower.includes('s03') || 
                     titleLower.includes('season') || 
                     titleLower.includes('complete') || 
                     titleLower.includes('weekly updates') || 
                     titleLower.includes('episode') || 
                     titleLower.includes('ep ');
    
    if (isTvShow) {
      if (tvShows.length < 10) tvShows.push(item);
    } else {
      if (movies.length < 10) movies.push(item);
    }
  }

  console.log(`Selected ${movies.length} Movies and ${tvShows.length} TV Shows to scrape.`);

  // Load language and categories from database
  let hindiLang = await prisma.language.findFirst({ where: { name: { contains: "Hindi", mode: "insensitive" } } });
  let englishLang = await prisma.language.findFirst({ where: { name: { contains: "English", mode: "insensitive" } } });
  
  if (!hindiLang) hindiLang = await prisma.language.create({ data: { name: "Hindi", slug: "hindi" } });
  if (!englishLang) englishLang = await prisma.language.create({ data: { name: "English", slug: "english" } });

  let bollywoodCat = await prisma.movieCategory.findFirst({ where: { name: { contains: "Bollywood", mode: "insensitive" } } });
  let hollywoodCat = await prisma.movieCategory.findFirst({ where: { name: { contains: "Hollywood", mode: "insensitive" } } });
  let tvShowsCat = await prisma.movieCategory.findFirst({ where: { name: { contains: "TV Shows", mode: "insensitive" } } });

  if (!bollywoodCat) bollywoodCat = await prisma.movieCategory.create({ data: { name: "Bollywood Movies", slug: "bollywood-movies" } });
  if (!hollywoodCat) hollywoodCat = await prisma.movieCategory.create({ data: { name: "Hollywood Movies", slug: "hollywood-movies" } });
  if (!tvShowsCat) tvShowsCat = await prisma.movieCategory.create({ data: { name: "TV Shows", slug: "tv-shows" } });

  let actionGenre = await prisma.genre.findFirst({ where: { name: { contains: "Action", mode: "insensitive" } } });
  if (!actionGenre) actionGenre = await prisma.genre.create({ data: { name: "Action", slug: "action" } });

  // Process Movies
  console.log("\n=== PROCESSING MOVIES ===");
  for (const item of movies) {
    try {
      const { title, year } = cleanTitle(item.rawTitle, false);
      const slug = item.url.replace(/\/$/, '').split('/').pop();
      
      console.log(`Scraping Movie: ${title} (${year})...`);
      const pageHtml = await fetchHtml(item.url);
      const details = extractDetails(pageHtml, item.url);

      const isHindi = item.rawTitle.toLowerCase().includes('hindi') || item.rawTitle.toLowerCase().includes('dual');
      const langId = isHindi ? hindiLang.id : englishLang.id;
      const catId = isHindi ? bollywoodCat.id : hollywoodCat.id;

      // Insert Movie
      const record = await prisma.movie.create({
        data: {
          title,
          slug,
          contentType: "MOVIE",
          status: "PUBLISHED",
          shortDescription: details.shortDescription,
          longDescription: details.longDescription,
          posterUrl: details.posterUrl,
          backdropUrl: details.posterUrl,
          releaseDate: new Date(`${year}-01-01`),
          runtime: 120,
          imdbRating: 7.2,
          quality: details.downloadLinks[0]?.quality || "1080p FHD",
          languageId: langId,
          categories: { connect: [{ id: catId }] },
          genres: { connect: [{ id: actionGenre.id }] },
          downloadLinks: {
            create: details.downloadLinks.map(link => ({
              source: link.source,
              url: link.url,
              quality: link.quality
            }))
          }
        }
      });
      console.log(`Inserted Movie: ${record.title} (ID: ${record.id}) with ${details.downloadLinks.length} mirrors.`);
    } catch (e) {
      console.error(`Failed to process movie ${item.rawTitle}:`, e.message);
    }
  }

  // Process TV Shows
  console.log("\n=== PROCESSING TV SHOWS ===");
  for (const item of tvShows) {
    try {
      const { title, year } = cleanTitle(item.rawTitle, true);
      const slug = item.url.replace(/\/$/, '').split('/').pop();
      
      console.log(`Scraping TV Show: ${title} (${year})...`);
      const pageHtml = await fetchHtml(item.url);
      const details = extractDetails(pageHtml, item.url);

      const isHindi = item.rawTitle.toLowerCase().includes('hindi') || item.rawTitle.toLowerCase().includes('dual');
      const langId = isHindi ? hindiLang.id : englishLang.id;

      // Insert TV Show
      const record = await prisma.movie.create({
        data: {
          title,
          slug,
          contentType: "TV_SHOW",
          status: "PUBLISHED",
          shortDescription: details.shortDescription,
          longDescription: details.longDescription,
          posterUrl: details.posterUrl,
          backdropUrl: details.posterUrl,
          releaseDate: new Date(`${year}-01-01`),
          runtime: 45,
          imdbRating: 7.8,
          quality: details.downloadLinks[0]?.quality || "720p HD",
          languageId: langId,
          categories: { connect: [{ id: tvShowsCat.id }] },
          genres: { connect: [{ id: actionGenre.id }] },
          downloadLinks: {
            create: details.downloadLinks.map(link => ({
              source: link.source,
              url: link.url,
              quality: link.quality
            }))
          }
        }
      });
      console.log(`Inserted TV Show: ${record.title} (ID: ${record.id}) with ${details.downloadLinks.length} mirrors.`);
    } catch (e) {
      console.error(`Failed to process TV show ${item.rawTitle}:`, e.message);
    }
  }

  console.log("\nMigration completed successfully!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
