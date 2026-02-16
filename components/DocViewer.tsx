"use client";

import { useMemo } from "react";
import { marked } from "marked";

type DocFull = {
  slug: string;
  title: string;
  status?: string;
  tags?: string[];
  updatedAt: string;
  content: string;
};

function linkifyObsidian(text: string) {
  // Convierte [[slug]] en links internos
  return text.replace(/\[\[([^\]]+)\]\]/g, (_m, p1) => {
    const slug = String(p1).trim().replace(/\s+/g, "-");
    return `[${p1}](/?doc=${encodeURIComponent(slug)})`;
  });
}

export default function DocViewer({
  doc,
}: {
  doc?: DocFull;
}) {
  const html = useMemo(() => {
    if (!doc) return "";
    const md = linkifyObsidian(doc.content || "");
    return marked.parse(md) as string;
  }, [doc]);

  if (!doc) {
    return (
      <div className="h-full flex items-center justify-center text-neutral-400">
        Selecciona un documento
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-5 py-4 border-b border-neutral-800 bg-neutral-950">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-xs text-neutral-400">
              {doc.status || "note"} · /{doc.slug}
            </div>
            <div className="text-lg mt-1">{doc.title}</div>
            <div className="text-xs text-neutral-500 mt-1">
              Actualizado: {new Date(doc.updatedAt).toLocaleString()}
              {!!(doc.tags?.length) && ` · Tags: ${doc.tags.join(", ")}`}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-5 py-6">
        <article
          className="prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}
