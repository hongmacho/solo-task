"use client";

import { useEffect, useState } from "react";
import { Task } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, X, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";

interface FocusModeProps {
  taskId: string;
  onClose: () => void;
  refreshKey: number;
  onRefresh: () => void;
}

export default function FocusMode({
  taskId,
  onClose,
  refreshKey,
  onRefresh,
}: FocusModeProps) {
  const [task, setTask] = useState<Task | null>(null);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetchTasks();
  }, [refreshKey]);

  useEffect(() => {
    if (allTasks.length > 0) {
      const index = allTasks.findIndex((t) => t.id === taskId);
      if (index >= 0) {
        setCurrentIndex(index);
        setTask(allTasks[index]);
      }
    }
  }, [allTasks, taskId]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/tasks?completed=false");
      if (!response.ok) throw new Error("Failed to fetch tasks");
      const data = await response.json();
      setAllTasks(data.filter((t: Task) => !t.isCompleted));
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      toast.error("태스크를 불러올 수 없습니다");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    if (!task) return;

    try {
      const response = await fetch(`/api/tasks/${task.id}/complete`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to complete task");

      toast.success("태스크를 완료했습니다!");
      onRefresh();

      // Move to next task
      const remainingTasks = allTasks.filter((t) => t.id !== task.id && !t.isCompleted);
      if (remainingTasks.length > 0) {
        setAllTasks(remainingTasks);
        setTask(remainingTasks[0]);
        setCurrentIndex(0);
      } else {
        onClose();
      }
    } catch (error) {
      toast.error("태스크를 완료할 수 없습니다");
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setTask(allTasks[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (currentIndex < allTasks.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setTask(allTasks[currentIndex + 1]);
    }
  };

  const priorityColor = {
    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    low: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  };

  const priorityLabel = {
    high: "높음",
    medium: "중간",
    low: "낮음",
  };

  if (loading || !task) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-slate-900">
        <p className="text-white">로딩 중...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex flex-col items-center justify-center p-4">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 hover:bg-slate-700 rounded-lg transition-colors text-white"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Main Focus Content */}
      <div className="w-full max-w-2xl">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="pt-8 pb-8">
            {/* Task Counter */}
            <div className="text-center mb-8">
              <p className="text-sm text-muted-foreground">
                {currentIndex + 1} / {allTasks.length}
              </p>
            </div>

            {/* Title */}
            <div className="mb-8">
              <h1 className="text-5xl font-bold text-white text-center leading-tight mb-4">
                {task.title}
              </h1>
              <div className="flex justify-center">
                <Badge className={priorityColor[task.priority as keyof typeof priorityColor]}>
                  {priorityLabel[task.priority as keyof typeof priorityLabel]}
                </Badge>
              </div>
            </div>

            {/* Description */}
            {task.description && (
              <div className="mb-8 p-6 bg-slate-700/50 rounded-lg border border-slate-600">
                <p className="text-lg text-slate-100 text-center">{task.description}</p>
              </div>
            )}

            {/* Tags */}
            {task.tags && JSON.parse(task.tags).length > 0 && (
              <div className="mb-8 flex justify-center gap-2 flex-wrap">
                {JSON.parse(task.tags).map((tag: any) => (
                  <Badge
                    key={typeof tag === 'string' ? tag : tag.id}
                    variant="outline"
                    className="text-slate-300 border-slate-500"
                  >
                    {typeof tag === 'string' ? tag : tag.name}
                  </Badge>
                ))}
              </div>
            )}

            {/* Due Date */}
            {task.dueDate && (
              <div className="mb-8 p-4 bg-slate-700/30 rounded-lg border border-slate-600 flex items-center justify-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <p className="text-slate-200">
                  마감일: {new Date(task.dueDate).toLocaleDateString("ko-KR")}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-4">
              <Button
                onClick={handleComplete}
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white w-full text-lg"
              >
                <CheckCircle2 className="w-6 h-6 mr-2" />
                완료하기 (Space)
              </Button>

              {/* Navigation */}
              <div className="flex gap-4">
                <Button
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  variant="outline"
                  className="flex-1"
                >
                  <ChevronLeft className="w-5 h-5 mr-2" />
                  이전
                </Button>
                <Button
                  onClick={handleNext}
                  disabled={currentIndex === allTasks.length - 1}
                  variant="outline"
                  className="flex-1"
                >
                  다음
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </div>

            {/* Info */}
            <div className="mt-8 text-center text-sm text-muted-foreground">
              <p>ESC로 나가기 • Space로 완료하기</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Keyboard Shortcuts */}
      {typeof window !== "undefined" && (
        <div
          onKeyDown={(e) => {
            if (e.code === "Space") {
              e.preventDefault();
              handleComplete();
            }
          }}
        />
      )}
    </div>
  );
}
