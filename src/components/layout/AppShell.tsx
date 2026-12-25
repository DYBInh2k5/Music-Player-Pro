"use client";

import { AlertCircle, BarChart3, Home, Library, LogIn, LogOut, Mic, Search, Upload, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthModal } from "@/components/auth/AuthModal";
import { FullscreenPlayer } from "@/components/player/FullscreenPlayer";
import { PlayerBar } from "@/components/player/PlayerBar";
import { RightPanel } from "@/components/layout/RightPanel";
import { Sidebar } from "@/components/layout/Sidebar";
import { RecorderModal } from "@/components/studio/RecorderModal";
import { MainViews } from "@/components/views/MainViews";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useLibraryStore } from "@/store/useLibraryStore";
import { usePlayerStore } from "@/store/usePlayerStore";

export function AppShell() {
  const [isDragging, setIsDragging] = useState(false);
  const [recorderOpen, setRecorderOpen] = useState(false);

  const hydrate = useLibraryStore((s) => s.hydrate);
  const syncFromCloud = useLibraryStore((s) => s.syncFromCloud);
  const addLocalFiles = useLibraryStore((s) => s.addLocalFiles);

  const user = useAuthStore((s) => s.user);
  const initAuth = useAuthStore((s) => s.initAuth);
  const setAuthModalOpen = useAuthStore((s) => s.setModalOpen);
  const logout = useAuthStore((s) => s.logout);
  const activeView = useLibraryStore((s) => s.activeView);
  const setActiveView = useLibraryStore((s) => s.setActiveView);
  const searchQuery = useLibraryStore((s) => s.searchQuery);
  const setSearchQuery = useLibraryStore((s) => s.setSearchQuery);

  const initEngineListeners = usePlayerStore((s) => s.initEngineListeners);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextTrack = usePlayerStore((s) => s.nextTrack);
  const prevTrack = usePlayerStore((s) => s.prevTrack);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const errorMessage = usePlayerStore((s) => s.errorMessage);
  const clearError = usePlayerStore((s) => s.clearError);

  useEffect(() => {
    void hydrate();
    initEngineListeners();
    initAuth();
  }, [hydrate, initEngineListeners, initAuth]);

  useEffect(() => {
    if (user?.uid) {
      void syncFromCloud(user.uid);
    }
  }, [user?.uid, syncFromCloud]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        void togglePlay();
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        void nextTrack();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        void prevTrack();
      } else if (e.key.toLowerCase() === "m") {
        toggleMute();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [togglePlay, nextTrack, prevTrack, toggleMute]);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const added = await addLocalFiles(e.dataTransfer.files);
      if (added.length > 0) {
        await playTrack(added[0], added);
      }
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className="h-screen w-screen flex flex-col bg-zinc-950 text-zinc-50 overflow-hidden relative"
    >
      {/* Drag & Drop Overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-50 bg-emerald-950/80 backdrop-blur-sm border-4 border-dashed border-emerald-400 flex flex-col items-center justify-center gap-3 pointer-events-none">
          <Upload className="w-12 h-12 text-emerald-400 animate-bounce" />
          <p className="text-xl font-bold text-white">Thả file nhạc vào đây để thêm vào thư viện</p>
          <p className="text-sm text-emerald-200">Hỗ trợ MP3, WAV, OGG, M4A, AAC, FLAC</p>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0">
        <Sidebar onOpenRecorder={() => setRecorderOpen(true)} />

        <main className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-zinc-900/50 to-zinc-950">
          {/* Top Bar */}
          <header className="h-16 shrink-0 px-4 md:px-8 flex items-center justify-between gap-4 border-b border-zinc-900/80">
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeView !== "search") setActiveView("search");
                  }}
                  placeholder="Tìm nhanh bài hát, nghệ sĩ..."
                  className="w-full pl-9 pr-3 py-2 rounded-full bg-zinc-900 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Cloud Auth + Mobile nav */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRecorderOpen(true)}
                title="Phòng thu ghi âm"
                className="md:hidden p-2 rounded-full bg-zinc-900 border border-zinc-800 text-rose-400"
              >
                <Mic className="w-4 h-4" />
              </button>

              {user ? (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs">
                  <User className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline text-emerald-200 max-w-36 truncate font-medium">
                    {user.displayName || user.email}
                  </span>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    title="Đăng xuất"
                    className="p-0.5 text-zinc-400 hover:text-white"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold transition-colors shadow-sm"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Đăng nhập</span>
                </button>
              )}

              <div className="flex md:hidden items-center gap-1">
                {[
                  { id: "home" as const, icon: Home },
                  { id: "search" as const, icon: Search },
                  { id: "library" as const, icon: Library },
                  { id: "stats" as const, icon: BarChart3 },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveView(item.id)}
                      className={cn(
                        "p-2 rounded-lg",
                        activeView === item.id ? "text-emerald-400 bg-zinc-900" : "text-zinc-400"
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>
          </header>

          {/* Error banner */}
          {errorMessage && (
            <div className="mx-4 md:mx-8 mt-3 px-4 py-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center justify-between">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {errorMessage}
              </span>
              <button type="button" onClick={clearError} className="p-1 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Scrollable View Content */}
          <div className="flex-1 overflow-y-auto px-4 md:px-8 pt-6">
            <MainViews />
          </div>
        </main>

        <RightPanel />
      </div>

      <PlayerBar />
      <FullscreenPlayer />
      <AuthModal />
      <RecorderModal open={recorderOpen} onClose={() => setRecorderOpen(false)} />
    </div>
  );
}
