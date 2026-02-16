"use client";

import { useMemo, useState } from "react";

type DocMeta = {
  slug: string;
  title: string;
  status?: string;
  tags?: string[];
  updatedAt: string;
};

export default function DocList({
  docs,
  activeSlug,
  onSelect,
  onCreate,
}: {
  docs: DocMeta[];
  activeSlug?: string;
  onSelect: (slug: string) => void;
  onCreate: (title: string) => Promise<void>;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return docs;
    return docs.filter((d) => {
      const hay =
        (d.title || "").toLowerCase() +
        " " +
        (d.slug || "").toLowerCase() +
        " " +
        (d.tags || []).join(" ").toLowerCase();
      return hay.includes(s);
    });
  }, [docs, q]);

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-neutral-800">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar (título, slug, tags)…"
          className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm outline-none"
        />
        <button
          onClick={async () => {
            const title = prompt("Título del documento:");
            if (title && title.trim()) await onCreate(title.trim());
          }}
          className="mt-2 w-full rounded-md bg-neutral-100 text-neutral-900 px-3 py-2 text-sm"
        >
          Nuevo documento
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        {filtered.map((d) => {
          const active = d.slug === activeSlug;
          return (
            <button
              key={d.slug}
              onClick={() => onSelect(d.slug)}
              className={[
                "w-full text-left px-3 py-3 border-b border-neutral-900 hover:bg-neutral-900",
                active ? "bg-neutral-900" : "",
              ].join(" ")}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm">{d.title}</div>
                <div className="text-[11px] text-neutral-400">
                  {d.status || "note"}
                </div>
              </div>
              <div className="mt-1 text-[11px] text-neutral-500 flex gap-2 flex-wrap">
                <span>/{d.slug}</span>
                <span>·</span>
                <span>{new Date(d.updatedAt).toLocaleString()}</span>
                {!!(d.tags?.length) && (
                  <>
                    <span>·</span>
                    <span>{d.tags.join(", ")}</span>
                  </>
                )}
              </div>
            </button>
          );
        })}
        {!filtered.length && (
          <div className="p-4 text-sm text-neutral-400">Sin resultados.</div>
        )}
      </div>
    </div>
  );
}
