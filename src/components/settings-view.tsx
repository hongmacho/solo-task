"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Moon, Sun, Keyboard, Download, Info } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

export default function SettingsView() {
  const { theme, setTheme } = useTheme();
  const [exporting, setExporting] = useState(false);

  const handleExportData = async () => {
    try {
      setExporting(true);
      const tasksRes = await fetch("/api/tasks");
      const tagsRes = await fetch("/api/tags");

      if (!tasksRes.ok || !tagsRes.ok) {
        throw new Error("Failed to fetch data");
      }

      const tasks = await tasksRes.json();
      const tags = await tagsRes.json();

      const exportData = {
        exportDate: new Date().toISOString(),
        version: "1.0",
        tasks,
        tags,
      };

      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `solotask-backup-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("데이터를 내보냈습니다");
    } catch (error) {
      toast.error("데이터를 내보낼 수 없습니다");
    } finally {
      setExporting(false);
    }
  };

  const shortcuts = [
    { key: "Cmd+N / Ctrl+N", description: "새 태스크 추가" },
    { key: "Cmd+F / Ctrl+F", description: "검색 열기" },
    { key: "j / k", description: "태스크 이동 (아래/위)" },
    { key: "Enter", description: "태스크 선택" },
    { key: "Space", description: "태스크 완료 토글" },
    { key: "Del", description: "태스크 삭제" },
    { key: "Esc", description: "포커스 모드 닫기" },
  ];

  return (
    <div className="space-y-6">
      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="appearance">외모</TabsTrigger>
          <TabsTrigger value="shortcuts">단축키</TabsTrigger>
          <TabsTrigger value="data">데이터</TabsTrigger>
        </TabsList>

        {/* Appearance */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                테마 설정
              </CardTitle>
              <CardDescription>
                앱의 테마를 선택하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Button
                  onClick={() => setTheme("light")}
                  variant={theme === "light" ? "default" : "outline"}
                  className="h-24 flex flex-col gap-2"
                >
                  <Sun className="w-6 h-6" />
                  <span>라이트</span>
                </Button>
                <Button
                  onClick={() => setTheme("dark")}
                  variant={theme === "dark" ? "default" : "outline"}
                  className="h-24 flex flex-col gap-2"
                >
                  <Moon className="w-6 h-6" />
                  <span>다크</span>
                </Button>
                <Button
                  onClick={() => setTheme("system")}
                  variant={theme === "system" ? "default" : "outline"}
                  className="h-24 flex flex-col gap-2"
                >
                  <div className="w-6 h-6 rounded border" />
                  <span>시스템</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="text-blue-900 dark:text-blue-200">테마 팁</CardTitle>
            </CardHeader>
            <CardContent className="text-blue-800 dark:text-blue-300 text-sm">
              <p>
                다크 모드는 야간 개발에 눈이 편합니다. 시스템 설정에 따라 자동으로
                전환됩니다.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Shortcuts */}
        <TabsContent value="shortcuts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Keyboard className="w-5 h-5" />
                키보드 단축키
              </CardTitle>
              <CardDescription>
                효율적인 작업을 위한 단축키
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {shortcuts.map((shortcut, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <p className="text-sm text-muted-foreground">
                      {shortcut.description}
                    </p>
                    <Badge variant="outline" className="font-mono text-xs">
                      {shortcut.key}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
            <CardHeader>
              <CardTitle className="text-green-900 dark:text-green-200">팁</CardTitle>
            </CardHeader>
            <CardContent className="text-green-800 dark:text-green-300 text-sm">
              <ul className="space-y-2">
                <li>• 포커스 모드에서 Space로 태스크를 빠르게 완료하세요</li>
                <li>• Cmd/Ctrl+N으로 새 태스크를 빠르게 추가하세요</li>
                <li>• Cmd/Ctrl+F로 검색을 열어서 필요한 태스크를 찾으세요</li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data */}
        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                데이터 관리
              </CardTitle>
              <CardDescription>
                태스크와 태그 데이터를 내보내세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={handleExportData}
                disabled={exporting}
                className="w-full"
              >
                {exporting ? "내보내는 중..." : "데이터 내보내기 (JSON)"}
              </Button>
              <p className="text-xs text-muted-foreground">
                모든 태스크와 태그가 JSON 파일로 다운로드됩니다.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-amber-50 dark:bg-amber-950 border-amber-200 dark:border-amber-800">
            <CardHeader>
              <CardTitle className="text-amber-900 dark:text-amber-200">주의</CardTitle>
            </CardHeader>
            <CardContent className="text-amber-800 dark:text-amber-300 text-sm">
              <ul className="space-y-2">
                <li>• 데이터는 로컬 저장소에만 저장됩니다</li>
                <li>• 정기적으로 백업을 내보내세요</li>
                <li>• 브라우저 캐시를 삭제하면 데이터가 손실될 수 있습니다</li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* About */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            앱 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">앱 이름</span>
            <span className="text-sm font-semibold">솔로태스크</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">버전</span>
            <span className="text-sm font-semibold">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">설명</span>
            <span className="text-sm font-semibold text-right">
              개인 개발자를 위한<br />극단적으로 단순한 할일 관리
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
