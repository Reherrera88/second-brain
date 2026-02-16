import fs from "fs/promises";
import path from "path";
import matter from "gray-matter";

export const BRAIN_DIR = path.join(process.cwd(), "brain");

export type DocMeta = {
  slug: string;
  title: string;
  status?: string;
  tags?: string[];
  updatedAt: string; // ISO
};

export type DocFull = DocMeta & {
  content: string; // markdown puro sin frontmatter
  raw: string; // archivo completo
};

function toSlug(fileName: string) {
  return fileName.replace(/\.md$/i, "");
}

export async function ensureBrainDir() {
  await fs.mkdir(BRAIN_DIR, { recursive: true });
}

export async function listDocs(): Promise<DocMeta[]> {
  await ensureBrainDir();
  const files = await fs.readdir(BRAIN_DIR);
  const mdFiles = files.filter((f) => f.toLowerCase().endsWith(".md"));

  const metas = await Promise.all(
    mdFiles.map(async (file) => {
      const fullPath = path.join(BRAIN_DIR, file);
      const stat = await fs.stat(fullPath);
      const raw = await fs.readFile(fullPath, "utf-8");
      const parsed = matter(raw);

      const slug = toSlug(file);
      const title =
        (parsed.data?.title as string) ||
        slug.replace(/[-_]/g, " ").trim() ||
        "Sin título";

      return {
        slug,
        title,
        status: (parsed.data?.status as string) || "note",
        tags: (parsed.data?.tags as string[]) || [],
        updatedAt: stat.mtime.toISOString(),
      } satisfies DocMeta;
    })
  );

  metas.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  return metas;
}

export async function getDoc(slug: string): Promise<DocFull> {
  await ensureBrainDir();
  const filePath = path.join(BRAIN_DIR, `${slug}.md`);
  const stat = await fs.stat(filePath);
  const raw = await fs.readFile(filePath, "utf-8");
  const parsed = matter(raw);

  const title =
    (parsed.data?.title as string) ||
    slug.replace(/[-_]/g, " ").trim() ||
    "Sin título";

  return {
    slug,
    title,
    status: (parsed.data?.status as string) || "note",
    tags: (parsed.data?.tags as string[]) || [],
    updatedAt: stat.mtime.toISOString(),
    content: parsed.content,
    raw,
  };
}

export async function createDoc(input: {
  slug?: string;
  title: string;
  status?: string;
  tags?: string[];
  content?: string;
}): Promise<DocMeta> {
  await ensureBrainDir();

  const slug =
    input.slug?.trim() ||
    input.title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) ||
    `doc-${Date.now()}`;

  const filePath = path.join(BRAIN_DIR, `${slug}.md`);

  const fm = {
    title: input.title,
    status: input.status || "note",
    tags: input.tags || [],
  };

  const body = input.content?.trim()
    ? input.content.trim() + "\n"
    : `# ${input.title}\n\n`;

  const raw =
    `---\n` +
    `title: ${fm.title}\n` +
    `status: ${fm.status}\n` +
    `tags: [${fm.tags.map((t) => String(t)).join(", ")}]\n` +
    `---\n\n` +
    body;

  await fs.writeFile(filePath, raw, "utf-8");
  const stat = await fs.stat(filePath);

  return {
    slug,
    title: fm.title,
    status: fm.status,
    tags: fm.tags,
    updatedAt: stat.mtime.toISOString(),
  };
}
