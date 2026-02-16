import { NextResponse } from "next/server";
import { getDoc } from "@/lib/docs";

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const doc = await getDoc(params.slug);
    return NextResponse.json({ doc });
  } catch {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
}
