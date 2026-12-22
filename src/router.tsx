import { createRouter } from "@tanstack/react-router";
import { AppErrorComponent } from "@/lib/error-component";
import { routeTree } from "./routeTree.gen";

/**
 * Plain query strings for search parameters (`?a=0.13.0&b=32.1`). The default serializer
 * JSON-quotes values that look like numbers (for example `b="32.1"`), which makes shareable
 * links such as the release comparator harder to read.
 */
function parseSearch(searchStr: string): Record<string, string> {
  const params = new URLSearchParams(searchStr.replace(/^\?/, ""));
  const result: Record<string, string> = {};
  for (const [key, value] of params) result[key] = value;
  return result;
}

function stringifySearch(search: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) {
    if (value === undefined || value === null) continue;
    params.set(key, String(value));
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function getRouter() {
  return createRouter({
    routeTree,
    defaultErrorComponent: AppErrorComponent,
    parseSearch,
    stringifySearch,
  });
}
