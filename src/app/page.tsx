"use client";

import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus, Settings, BarChart3, CheckCircle2, Search } from "lucide-react";
import Dashboard from "@/components/dashboard";
import TaskList from "@/components/task-list";
import FocusMode from "@/components/focus-mode";
import StatsView from "@/components/stats-view";
import SettingsView from "@/components/settings-view";
import TaskForm from "@/components/task-form";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { initializeDb } from "@/db";

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    // Initialize database
    try {
      initializeDb();
    } catch (error) {
      console.error("Database initialization error:", error);
    }
  }, []);

  const handleTaskCreated = () => {
    setShowTaskForm(false);
    setRefreshKey((k) => k + 1);
  };

  const handleStartFocus = (taskId: string) => {
    setFocusTaskId(taskId);
    setActiveTab("focus");
  };

  const handleFocusClose = () => {
    setFocusTaskId(null);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+N or Ctrl+N for new task
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault();
        setShowTaskForm(true);
      }
      // Cmd+F or Ctrl+F for search
      if ((e.metaKey || e.ctrlKey) && e.key === "f") {
        e.preventDefault();
        setActiveTab("list");
      }
      // Escape to close focus mode
      if (e.key === "Escape" && focusTaskId) {
        handleFocusClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [focusTaskId]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {focusTaskId ? (
        <FocusMode
          taskId={focusTaskId}
          onClose={handleFocusClose}
          refreshKey={refreshKey}
          onRefresh={() => setRefreshKey((k) => k + 1)}
        />
      ) : (
        <div className="flex flex-col h-screen">
          {/* Header */}
          <header className="border-b bg-white dark:bg-slate-950 sticky top-0 z-40 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-primary">솔로태스크</h1>
                <p className="text-sm text-muted-foreground">개인 개발자를 위한 할일 관리</p>
              </div>
              <Button
                onClick={() => setShowTaskForm(true)}
                className="gap-2"
                size="lg"
              >
                <Plus className="w-5 h-5" />
                새 태스크
              </Button>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-hidden">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="h-full flex flex-col"
            >
              <div className="border-b bg-white dark:bg-slate-900 sticky top-[73px] z-30 px-4 sm:px-6 lg:px-8">
                <TabsList className="w-full justify-start rounded-none border-none bg-transparent">
                  <TabsTrigger value="dashboard">대시보드</TabsTrigger>
                  <TabsTrigger value="list">태스크 목록</TabsTrigger>
                  <TabsTrigger value="focus">포커스 모드</TabsTrigger>
                  <TabsTrigger value="stats">통계</TabsTrigger>
                  <TabsTrigger value="settings" className="ml-auto">
                    <Settings className="w-4 h-4" />
                  </TabsTrigger>
                </TabsList>
              </div>

              <div className="flex-1 overflow-auto">
                <TabsContent
                  value="dashboard"
                  className="m-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full"
                >
                  <Dashboard
                    key={refreshKey}
                    onStartFocus={handleStartFocus}
                    onTaskCreated={() => setRefreshKey((k) => k + 1)}
                  />
                </TabsContent>

                <TabsContent
                  value="list"
                  className="m-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full"
                >
                  <TaskList
                    key={refreshKey}
                    onStartFocus={handleStartFocus}
                    onTaskUpdated={() => setRefreshKey((k) => k + 1)}
                  />
                </TabsContent>

                <TabsContent
                  value="focus"
                  className="m-0 p-0"
                >
                  {focusTaskId ? (
                    <FocusMode
                      taskId={focusTaskId}
                      onClose={handleFocusClose}
                      refreshKey={refreshKey}
                      onRefresh={() => setRefreshKey((k) => k + 1)}
                    />
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-muted-foreground">포커스할 태스크를 선택해주세요</p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent
                  value="stats"
                  className="m-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full"
                >
                  <StatsView key={refreshKey} />
                </TabsContent>

                <TabsContent
                  value="settings"
                  className="m-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full"
                >
                  <SettingsView />
                </TabsContent>
              </div>
            </Tabs>
          </main>
        </div>
      )}

      {/* Task Form Dialog */}
      <Dialog open={showTaskForm} onOpenChange={setShowTaskForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>새 태스크 추가</DialogTitle>
          </DialogHeader>
          <TaskForm
            onSuccess={handleTaskCreated}
            onCancel={() => setShowTaskForm(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
