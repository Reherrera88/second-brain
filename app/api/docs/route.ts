import { NextResponse } from "next/server";
import { createDoc, listDocs } from "@/lib/docs";

export async function GET() {
  const docs = await listDocs();
  return NextResponse.json({ docs });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!body?.title || typeof body.title !== "string") {
    return NextResponse.json({ error: "title requerido" }, { status: 400 });
  }

  const doc = await createDoc({
    title: body.title,
    slug: typeof body.slug === "string" ? body.slug : undefined,
    status: typeof body.status === "string" ? body.status : undefined,
    tags: Array.isArray(body.tags) ? body.tags : undefined,
    content: typeof body.content === "string" ? body.content : undefined,
  });

  return NextResponse.json({ doc }, { status: 201 });
}
