import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tags } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const updates = body;

    await db.update(tags).set(updates as any).where(eq(tags.id, params.id));

    const result = await db.select().from(tags).where(eq(tags.id, params.id));
    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to update tag:", error);
    return NextResponse.json({ error: "태그를 수정할 수 없습니다" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.delete(tags).where(eq(tags.id, params.id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete tag:", error);
    return NextResponse.json({ error: "태그를 삭제할 수 없습니다" }, { status: 500 });
  }
}
