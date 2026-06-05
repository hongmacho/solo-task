import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const now = new Date().toISOString();
    const task = await db.select().from(tasks).where(eq(tasks.id, params.id));

    if (!task.length) {
      return NextResponse.json({ error: "태스크를 찾을 수 없습니다" }, { status: 404 });
    }

    const isCompleted = !task[0].isCompleted;

    await db
      .update(tasks)
      .set({
        isCompleted,
        completedAt: isCompleted ? now : null,
        isTodayFocus: false,
        focusOrder: null,
        updatedAt: now,
      })
      .where(eq(tasks.id, params.id));

    const result = await db.select().from(tasks).where(eq(tasks.id, params.id));
    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to complete task:", error);
    return NextResponse.json({ error: "태스크를 완료할 수 없습니다" }, { status: 500 });
  }
}
