"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Target, TrendingUp } from "lucide-react";
import { Task } from "@/db/schema";
import TaskItem from "./task-item";

interface DashboardProps {
  onStartFocus: (taskId: string) => void;
  onTaskCreated: () => void;
}

export default function Dashboard({ onStartFocus, onTaskCreated }: DashboardProps) {
  const [todayTasks, setTodayTasks] = useState<Task[]>([]);
  const [focusTasks, setFocusTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tasksRes, statsRes] = await Promise.all([
        fetch("/api/tasks"),
        fetch("/api/stats"),
      ]);

      const tasks = await tasksRes.json();
      const statsData = await statsRes.json();

      const today = new Date().toISOString().split("T")[0];
      const todayTasks = tasks.filter((t: Task) => t.dueDate === today && !t.isCompleted);
      const focusTasks = tasks
        .filter((t: Task) => t.isTodayFocus)
        .sort((a: Task, b: Task) => (a.focusOrder || 0) - (b.focusOrder || 0));

      setTodayTasks(todayTasks);
      setFocusTasks(focusTasks);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-20" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-12" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const priorityColor = {
    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    low: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Target className="w-4 h-4" />
              전체 태스크
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              완료됨
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.completed || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" />
              진행 중
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pending || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              완료율
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.completionRate || 0}%</div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Focus Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            오늘의 3가지
          </CardTitle>
          <CardDescription>
            {focusTasks.length === 0
              ? "오늘의 우선순위 태스크를 3개까지 선택할 수 있습니다"
              : `${focusTasks.length}개 선택됨`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {focusTasks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                아직 오늘의 3가지가 없습니다. 태스크 목록에서 선택해보세요!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {focusTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 border rounded-lg bg-card hover:bg-accent/5 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{task.title}</h3>
                        <Badge className={priorityColor[task.priority as keyof typeof priorityColor]}>
                          {task.priority === "high"
                            ? "높음"
                            : task.priority === "medium"
                            ? "중간"
                            : "낮음"}
                        </Badge>
                      </div>
                      {task.description && (
                        <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                      )}
                    </div>
                    <Button
                      onClick={() => onStartFocus(task.id)}
                      variant="outline"
                      size="sm"
                    >
                      포커스
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Today's Tasks */}
      <Card>
        <CardHeader>
          <CardTitle>오늘의 할일</CardTitle>
          <CardDescription>
            {todayTasks.length === 0
              ? "오늘의 태스크가 없습니다"
              : `${todayTasks.length}개의 태스크`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {todayTasks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                오늘의 할일이 모두 완료되었습니다! 축하합니다!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayTasks.slice(0, 5).map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onStartFocus={onStartFocus}
                  onTaskUpdated={fetchData}
                />
              ))}
              {todayTasks.length > 5 && (
                <p className="text-sm text-muted-foreground">
                  +{todayTasks.length - 5}개 더 있습니다
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
