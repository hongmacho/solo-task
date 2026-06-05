"use client";

import { useState } from "react";
import { Task } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

interface TaskItemProps {
  task: Task;
  onStartFocus: (taskId: string) => void;
  onTaskUpdated: () => void;
}

export default function TaskItem({
  task,
  onStartFocus,
  onTaskUpdated,
}: TaskItemProps) {
  const [loading, setLoading] = useState(false);

  const handleToggleComplete = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/tasks/${task.id}/complete`, {
        method: "POST",
      });

      if (!response.ok) throw new Error("Failed to toggle task");

      toast.success(
        task.isCompleted
          ? "태스크를 미완료로 변경했습니다"
          : "태스크를 완료했습니다!"
      );
      onTaskUpdated();
    } catch (error) {
      toast.error("태스크를 변경할 수 없습니다");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("이 태스크를 삭제하시겠습니까?")) return;

    try {
      setLoading(true);
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete task");

      toast.success("태스크를 삭제했습니다");
      onTaskUpdated();
    } catch (error) {
      toast.error("태스크를 삭제할 수 없습니다");
    } finally {
      setLoading(false);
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

  return (
    <div
      className={`p-4 border rounded-lg transition-colors ${
        task.isCompleted
          ? "bg-muted/50 opacity-60"
          : "bg-card hover:bg-accent/5"
      }`}
    >
      <div className="flex items-start gap-3">
        <Checkbox
          checked={task.isCompleted}
          onCheckedChange={handleToggleComplete}
          disabled={loading}
          className="mt-1"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3
              className={`font-semibold ${
                task.isCompleted ? "line-through text-muted-foreground" : ""
              }`}
            >
              {task.title}
            </h3>
            <Badge className={priorityColor[task.priority as keyof typeof priorityColor]}>
              {priorityLabel[task.priority as keyof typeof priorityLabel]}
            </Badge>
          </div>
          {task.description && (
            <p
              className={`text-sm mt-1 ${
                task.isCompleted
                  ? "text-muted-foreground line-through"
                  : "text-muted-foreground"
              }`}
            >
              {task.description}
            </p>
          )}
          {task.tags && (
            <div className="flex gap-2 mt-2 flex-wrap">
              {JSON.parse(task.tags).map((tag: any) => (
                <Badge key={typeof tag === 'string' ? tag : tag.id} variant="outline" className="text-xs">
                  {typeof tag === 'string' ? tag : tag.name}
                </Badge>
              ))}
            </div>
          )}
          {task.dueDate && (
            <p className="text-xs text-muted-foreground mt-2">
              마감: {new Date(task.dueDate).toLocaleDateString("ko-KR")}
            </p>
          )}
        </div>
        <div className="flex gap-2 flex-shrink-0">
          {!task.isCompleted && (
            <Button
              onClick={() => onStartFocus(task.id)}
              variant="outline"
              size="sm"
            >
              포커스
            </Button>
          )}
          <Button
            onClick={handleDelete}
            variant="ghost"
            size="sm"
            disabled={loading}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
