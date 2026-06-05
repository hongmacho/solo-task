import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const task = await db.select().from(tasks).where(eq(tasks.id, params.id));
    if (!task.length) {
      return NextResponse.json({ error: "태스크를 찾을 수 없습니다" }, { status: 404 });
    }
    return NextResponse.json(task[0]);
  } catch (error) {
    console.error("Failed to fetch task:", error);
    return NextResponse.json({ error: "태스크를 불러올 수 없습니다" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const now = new Date().toISOString();

    const updates = {
      ...body,
      tags: body.tags ? JSON.stringify(body.tags) : undefined,
      updatedAt: now,
    };

    // Remove undefined values
    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

    await db.update(tasks).set(updates as any).where(eq(tasks.id, params.id));

    const result = await db.select().from(tasks).where(eq(tasks.id, params.id));
    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to update task:", error);
    return NextResponse.json({ error: "태스크를 수정할 수 없습니다" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.delete(tasks).where(eq(tasks.id, params.id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete task:", error);
    return NextResponse.json({ error: "태스크를 삭제할 수 없습니다" }, { status: 500 });
  }
}
