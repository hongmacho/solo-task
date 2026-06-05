import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getCurrentDate(): string {
  const date = new Date();
  return date.toISOString().split("T")[0];
}

export function getWeekStats(tasks: any[], days: number = 7): number[] {
  const stats = Array(days).fill(0);
  const today = new Date();

  tasks.forEach((task) => {
    if (!task.completedAt) return;
    const completedDate = new Date(task.completedAt);
    const diffTime = today.getTime() - completedDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < days) {
      stats[days - 1 - diffDays]++;
    }
  });

  return stats;
}

export function getMonthStats(tasks: any[], days: number = 30): number[] {
  const stats = Array(days).fill(0);
  const today = new Date();

  tasks.forEach((task) => {
    if (!task.completedAt) return;
    const completedDate = new Date(task.completedAt);
    const diffTime = today.getTime() - completedDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < days) {
      stats[days - 1 - diffDays]++;
    }
  });

  return stats;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatTime(date: string): string {
  return new Date(date).toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isToday(date: string): boolean {
  const taskDate = new Date(date).toISOString().split("T")[0];
  const today = new Date().toISOString().split("T")[0];
  return taskDate === today;
}

export function isTomorrow(date: string): boolean {
  const taskDate = new Date(date);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return taskDate.toISOString().split("T")[0] === tomorrow.toISOString().split("T")[0];
}

export function isPastDue(date: string): boolean {
  const taskDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return taskDate < today;
}
