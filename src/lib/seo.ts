export const SITE_URL = "https://bitcoin-archive.vercel.app";
export const SITE_NAME = "The Bitcoin Archive";
export const SITE_DESCRIPTION =
  "The Bitcoin Archive: Bitcoin releases from Satoshi’s 0.1 client in 2009 to Bitcoin Core 32.1, with the dates, people, BIPs, glossary, sources and bookmarks that shaped them.";

export function absoluteUrl(path = "/"): string {
  return new URL(path, SITE_URL).toString();
}

export function pageHead({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: absoluteUrl(path) },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: absoluteUrl(path) }],
  };
}
