import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { getPublishedPosts } from "@/lib/blog";
import { createMetadata } from "@/lib/metadata";
import { getAllProjects } from "@/lib/projects-db";
import { JsonLd, searchResultsPageSchema } from "@/components/seo/json-ld";

export const metadata: Metadata = createMetadata({
  title: "Search",
  description: "Search projects and blog posts by Nitheesh Rajendran.",
  path: "/search",
  noIndex: true,
});

type Result = { name: string; path: string; kind: string; summary: string };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}): Promise<ReactNode> {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) ?? "";
  const needle = query.toLowerCase();

  let results: Result[] = [];
  if (needle) {
    const [projects, posts] = await Promise.all([getAllProjects(), getPublishedPosts()]);
    results = [
      ...projects
        .filter((p) => `${p.name} ${p.headline} ${p.description}`.toLowerCase().includes(needle))
        .map((p) => ({ name: p.name, path: `/projects/${p.id}`, kind: "Project", summary: p.headline })),
      ...posts
        .filter((p) => `${p.title} ${p.excerpt}`.toLowerCase().includes(needle))
        .map((p) => ({ name: p.title, path: `/blog/${p.slug}`, kind: "Blog", summary: p.excerpt })),
    ];
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-275 flex-1 px-6 py-16 sm:px-10">
      <JsonLd items={[searchResultsPageSchema(query, results)]} />
      <h1 className="font-serif text-4xl font-medium tracking-tight">Search</h1>
      <form action="/search" className="mt-6">
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search projects and posts"
          className="w-full rounded-lg border border-foreground/20 bg-transparent px-4 py-3"
        />
      </form>
      {query && (
        <ul className="mt-8 flex flex-col gap-4">
          {results.length === 0 && <li className="text-foreground/65">No results for “{query}”.</li>}
          {results.map((r) => (
            <li key={r.path}>
              <Link href={r.path} className="text-lg font-medium underline-offset-4 hover:underline">
                {r.name}
              </Link>
              <p className="text-sm text-foreground/65">
                {r.kind} — {r.summary}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
