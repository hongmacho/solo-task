import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { eq, desc, and, or, like } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get("search");
    const priority = searchParams.get("priority");
    const tag = searchParams.get("tag");
    const completed = searchParams.get("completed");
    const sortBy = searchParams.get("sortBy") || "priority";

    let query = db.select().from(tasks);
    const conditions: any[] = [];

    if (search) {
      conditions.push(
        or(
          like(tasks.title, `%${search}%`),
          like(tasks.description, `%${search}%`)
        )
      );
    }

    if (priority && priority !== "all") {
      conditions.push(eq(tasks.priority, priority as any));
    }

    if (completed !== null && completed !== undefined) {
      conditions.push(eq(tasks.isCompleted, completed === "true"));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    let result: any[] = [];

    if (sortBy === "priority") {
      result = await query.orderBy(
        desc(tasks.priority === "high" ? 1 : tasks.priority === "medium" ? 2 : 3),
        desc(tasks.createdAt)
      ) as any[];
    } else if (sortBy === "dueDate") {
      result = await query.orderBy(desc(tasks.dueDate), desc(tasks.createdAt)) as any[];
    } else {
      result = await query.orderBy(desc(tasks.createdAt)) as any[];
    }

    // Filter by tag if needed
    if (tag) {
      result = result.filter(
        (task) =>
          task.tags &&
          JSON.parse(task.tags).some((t: any) =>
            typeof t === 'string' ? t === tag : t.name === tag
          )
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to fetch tasks:", error);
    return NextResponse.json({ error: "태스크를 불러올 수 없습니다" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, priority = "medium", tags, dueDate } = body;

    if (!title) {
      return NextResponse.json(
        { error: "제목은 필수입니다" },
        { status: 400 }
      );
    }

    const id = generateId();
    const now = new Date().toISOString();

    const newTask = {
      id,
      title,
      description,
      priority,
      tags: tags ? JSON.stringify(tags) : null,
      dueDate,
      isCompleted: false,
      isTodayFocus: false,
      focusOrder: null,
      completedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    await db.insert(tasks).values(newTask as any);
    return NextResponse.json(newTask, { status: 201 });
  } catch (error) {
    console.error("Failed to create task:", error);
    return NextResponse.json(
      { error: "태스크를 생성할 수 없습니다" },
      { status: 500 }
    );
  }
}
