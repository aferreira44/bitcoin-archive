import { createFileRoute } from "@tanstack/react-router";
import { ArchiveApp } from "@/components/archive-app";
import { SITE_DESCRIPTION, SITE_NAME, pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      path: "/",
    }),
  component: Home,
});

function Home() {
  return <ArchiveApp />;
}
