import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getWeekStats, getMonthStats } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const allTasks = await db.select().from(tasks);
    const completedTasks = allTasks.filter((t) => t.isCompleted);
    const today = new Date().toISOString().split("T")[0];
    const todaysTasks = allTasks.filter(
      (t) => t.dueDate === today
    );

    const weekStats = getWeekStats(completedTasks, 7);
    const monthStats = getMonthStats(completedTasks, 30);

    // Calculate streak
    let streak = 0;
    const sortedCompleted = completedTasks
      .filter((t) => t.completedAt)
      .sort((a, b) => new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime());

    if (sortedCompleted.length > 0) {
      const lastCompletedDate = new Date(sortedCompleted[0].completedAt!);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const lastCompletedDay = lastCompletedDate.toISOString().split("T")[0];
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      if (lastCompletedDay === today || lastCompletedDay === yesterdayStr) {
        for (let i = 0; i < sortedCompleted.length; i++) {
          const checkDate = new Date(sortedCompleted[i].completedAt!);
          const expectedDate = new Date();
          expectedDate.setDate(expectedDate.getDate() - i);
          const checkDateStr = checkDate.toISOString().split("T")[0];
          const expectedDateStr = expectedDate.toISOString().split("T")[0];

          if (checkDateStr === expectedDateStr) {
            streak++;
          } else {
            break;
          }
        }
      }
    }

    const stats = {
      total: allTasks.length,
      completed: completedTasks.length,
      pending: allTasks.length - completedTasks.length,
      todayTasks: todaysTasks.length,
      completionRate: allTasks.length > 0 ? Math.round((completedTasks.length / allTasks.length) * 100) : 0,
      weekStats,
      monthStats,
      streak,
      lastCompleted: completedTasks.length > 0 ? completedTasks[completedTasks.length - 1].completedAt : null,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Failed to fetch stats:", error);
    return NextResponse.json({ error: "통계를 불러올 수 없습니다" }, { status: 500 });
  }
}
