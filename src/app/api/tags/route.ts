import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tags } from "@/db/schema";
import { eq } from "drizzle-orm";
import { generateId } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const allTags = await db.select().from(tags);
    return NextResponse.json(allTags);
  } catch (error) {
    console.error("Failed to fetch tags:", error);
    return NextResponse.json({ error: "태그를 불러올 수 없습니다" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color = "#6B7280" } = body;

    if (!name) {
      return NextResponse.json(
        { error: "태그 이름은 필수입니다" },
        { status: 400 }
      );
    }

    const id = generateId();
    const now = new Date().toISOString();

    const newTag = {
      id,
      name,
      color,
      createdAt: now,
    };

    await db.insert(tags).values(newTag as any);
    return NextResponse.json(newTag, { status: 201 });
  } catch (error) {
    console.error("Failed to create tag:", error);
    return NextResponse.json(
      { error: "태그를 생성할 수 없습니다" },
      { status: 500 }
    );
  }
}
