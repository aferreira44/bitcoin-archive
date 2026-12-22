import { BOOKMARKS } from "@/data/bookmarks";
import { CAPABILITIES } from "@/data/capabilities";
import { CODE_ARCHIVES, REPO_LINKS, REPO_SOURCES } from "@/data/history";
import { BIP_ENTRIES, SOURCE_GROUPS } from "@/lib/archive-index";

const candidates = [
  ...SOURCE_GROUPS.flatMap((group) => group.rawUrls),
  ...BOOKMARKS.map((bookmark) => bookmark.url),
  ...BIP_ENTRIES.map((entry) => entry.url),
  ...CAPABILITIES.flatMap((capability) => capability.sources.map((source) => source.url)),
  ...CODE_ARCHIVES.map((archive) => archive.href),
  ...Object.values(REPO_LINKS),
  ...Object.values(REPO_SOURCES),
];

const urls = [
  ...new Set(
    candidates
      .map((url) => url.trim())
      .filter((url) => url.startsWith("http://") || url.startsWith("https://")),
  ),
].sort((a, b) => a.localeCompare(b, "en"));

process.stdout.write(`# External links\n\n${urls.map((url) => `- ${url}`).join("\n")}\n`);
