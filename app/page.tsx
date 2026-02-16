"use client";

import { useEffect, useMemo, useState } from "react";
import DocList from "@/components/DocList";
import DocViewer from "@/components/DocViewer";

type DocMeta = {
  slug: string;
  title: string;
  status?: string;
  tags?: string[];
  updatedAt: string;
};

type DocFull = DocMeta & { content: string };

function getDocFromUrl() {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.href);
  return url.searchParams.get("doc") || "";
}

export default function Home() {
  const [docs, setDocs] = useState<DocMeta[]>([]);
  const [activeSlug, setActiveSlug] = useState<string>("");
  const [activeDoc, setActiveDoc] = useState<DocFull | undefined>(undefined);

  async function refreshList() {
    const res = await fetch("/api/docs", { cache: "no-store" });
    const json = await res.json();
    setDocs(json.docs || []);
  }

  async function openDoc(slug: string) {
    setActiveSlug(slug);
    const url = new URL(window.location.href);
    url.searchParams.set("doc", slug);
    window.history.replaceState({}, "", url.toString());

    const res = await fetch(`/api/docs/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    const json = await res.json();
    setActiveDoc(json.doc);
  }

  async function create(title: string) {
    const res = await fetch("/api/docs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) return;

    await refreshList();
    const json = await res.json();
    if (json?.doc?.slug) await openDoc(json.doc.slug);
  }

  useEffect(() => {
    (async () => {
      await refreshList();
      const initial = getDocFromUrl();
      if (initial) await openDoc(initial);
    })();
  }, []);

  const headerTitle = useMemo(() => {
    if (activeDoc?.title) return activeDoc.title;
    return "Segundo cerebro";
  }, [activeDoc]);

  return (
    <div className="h-screen w-screen bg-neutral-950 text-neutral-100">
      <div className="h-12 border-b border-neutral-800 flex items-center px-4">
        <div className="text-sm text-neutral-400">Brain</div>
        <div className="mx-3 text-neutral-700">/</div>
        <div className="text-sm">{headerTitle}</div>
        <div className="ml-auto text-xs text-neutral-500">
          Carpeta: /brain
        </div>
      </div>

      <div className="h-[calc(100vh-3rem)] grid grid-cols-[340px_1fr]">
        <aside className="border-r border-neutral-800">
          <DocList
            docs={docs}
            activeSlug={activeSlug}
            onSelect={openDoc}
            onCreate={create}
          />
        </aside>

        <main>
          <DocViewer doc={activeDoc} />
        </main>
      </div>
    </div>
  );
}
