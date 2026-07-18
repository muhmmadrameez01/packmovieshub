import * as React from "react";

interface MovieSchemaProps {
  title: string;
  description: string;
  image: string;
  dateCreated?: string | Date;
  directorName?: string;
  actorsNames?: string[];
  imdbRating?: number;
}

export function MovieSchema({
  title,
  description,
  image,
  dateCreated,
  directorName,
  actorsNames,
  imdbRating,
}: MovieSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Movie",
    "name": title,
    "description": description,
    "image": image,
    ...(dateCreated && { "dateCreated": new Date(dateCreated).toISOString().split("T")[0] }),
    ...(directorName && {
      "director": {
        "@type": "Person",
        "name": directorName,
      },
    }),
    ...(actorsNames &&
      actorsNames.length > 0 && {
        "actor": actorsNames.map((name) => ({
          "@type": "Person",
          "name": name,
        })),
      }),
    ...(imdbRating && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": imdbRating.toFixed(1),
        "bestRating": "10",
        "worstRating": "1",
        "ratingCount": "100", // Placeholder count or dynamic
      },
    }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface BlogSchemaProps {
  title: string;
  description: string;
  image: string;
  datePublished: string | Date;
  authorName: string;
  publisherName?: string;
  url: string;
}

export function BlogPostingSchema({
  title,
  description,
  image,
  datePublished,
  authorName,
  publisherName = "Pack Movies Hub",
  url,
}: BlogSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": title,
    "description": description,
    "image": [image],
    "datePublished": new Date(datePublished).toISOString(),
    "dateModified": new Date().toISOString(),
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": url,
    },
    "author": {
      "@type": "Person",
      "name": authorName,
    },
    "publisher": {
      "@type": "Organization",
      "name": publisherName,
      "logo": {
        "@type": "ImageObject",
        "url": `${url.split("/blogs")[0]}/logo.png`,
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface BreadcrumbsProps {
  items: { name: string; item: string }[];
}

export function BreadcrumbsSchema({ items }: BreadcrumbsProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map((item, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": item.name,
      "item": item.item,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Pack Movies Hub",
    "url": "https://packmovieshub.com",
    "logo": "https://packmovieshub.com/logo.png",
    "sameAs": [
      "https://facebook.com/packmovieshub",
      "https://twitter.com/packmovieshub",
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
