"use client";

import {
  BarChart3,
  Disc3,
  Heart,
  Home,
  Library,
  LogIn,
  LogOut,
  Mic,
  Plus,
  Search,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { useLibraryStore } from "@/store/useLibraryStore";
import { usePlayerStore } from "@/store/usePlayerStore";

interface SidebarProps {
  onOpenRecorder?: () => void;
}

export function Sidebar({ onOpenRecorder }: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");

  const activeView = useLibraryStore((s) => s.activeView);
  const selectedPlaylistId = useLibraryStore((s) => s.selectedPlaylistId);
  const playlists = useLibraryStore((s) => s.playlists);
  const likedCount = useLibraryStore((s) => s.likedTrackIds.length);
  const setActiveView = useLibraryStore((s) => s.setActiveView);
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const deletePlaylist = useLibraryStore((s) => s.deletePlaylist);
  const addLocalFiles = useLibraryStore((s) => s.addLocalFiles);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const user = useAuthStore((s) => s.user);
  const setAuthModalOpen = useAuthStore((s) => s.setModalOpen);
  const logout = useAuthStore((s) => s.logout);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const pl = await createPlaylist(newName.trim());
    setNewName("");
    setCreating(false);
    setActiveView("playlist", pl.id);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const added = await addLocalFiles(e.target.files);
    if (added.length > 0) {
      await playTrack(added[0], added);
    }
    e.target.value = "";
  };

  const navItems = [
    { id: "home" as const, label: "Trang chủ", icon: Home },
    { id: "search" as const, label: "Tìm kiếm", icon: Search },
    { id: "library" as const, label: "Thư viện", icon: Library },
    { id: "stats" as const, label: "Thống kê", icon: BarChart3 },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 shrink-0 bg-zinc-950 border-r border-zinc-900 p-3 gap-3">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-3 py-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <Disc3 className="w-5 h-5 text-zinc-950" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight text-white">Music Player Pro</h1>
          <p className="text-[11px] text-zinc-400">Studio Edition</p>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                active
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
              )}
            >
              <Icon className={cn("w-4 h-4", active && "text-emerald-400")} />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Upload & Studio CTA */}
      <div className="px-1 space-y-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-colors shadow-lg shadow-emerald-500/15"
        >
          <Upload className="w-4 h-4" />
          Tải nhạc từ máy
        </button>
        {onOpenRecorder && (
          <button
            type="button"
            onClick={onOpenRecorder}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-medium text-xs transition-colors"
          >
            <Mic className="w-3.5 h-3.5 text-rose-400" />
            Phòng thu (Ghi âm)
          </button>
        )}
      </div>

      {/* Playlists section */}
      <div className="flex-1 flex flex-col min-h-0 bg-zinc-900/40 rounded-2xl border border-zinc-900 p-2.5">
        <div className="flex items-center justify-between px-1.5 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Playlists
          </span>
          <button
            type="button"
            onClick={() => setCreating((v) => !v)}
            title="Tạo playlist mới"
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {creating && (
          <form onSubmit={handleCreate} className="mb-2 flex gap-1.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Tên playlist..."
              autoFocus
              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="px-2.5 py-1.5 rounded-lg bg-emerald-500 text-zinc-950 text-xs font-semibold"
            >
              Tạo
            </button>
          </form>
        )}

        <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
          {/* Liked Songs shortcut */}
          <button
            type="button"
            onClick={() => setActiveView("library")}
            className="w-full flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-zinc-800/70 transition-colors text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-emerald-400 flex items-center justify-center shrink-0">
              <Heart className="w-4 h-4 text-white fill-white" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-100 truncate">Bài hát yêu thích</p>
              <p className="text-[11px] text-zinc-400">{likedCount} bài hát</p>
            </div>
          </button>

          {playlists.map((pl) => {
            const active = activeView === "playlist" && selectedPlaylistId === pl.id;
            return (
              <div
                key={pl.id}
                className={cn(
                  "group flex items-center gap-2 px-2 py-1.5 rounded-xl transition-colors",
                  active ? "bg-zinc-800 text-white" : "hover:bg-zinc-800/60 text-zinc-300"
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveView("playlist", pl.id)}
                  className="flex-1 flex items-center gap-2.5 min-w-0 text-left"
                >
                  <img
                    src={pl.coverUrl || "/covers/midnight-lofi.svg"}
                    alt={pl.name}
                    className="w-9 h-9 rounded-lg object-cover shrink-0 bg-zinc-800"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium truncate">{pl.name}</p>
                    <p className="text-[11px] text-zinc-400">{pl.trackIds.length} bài</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => void deletePlaylist(pl.id)}
                  title="Xóa playlist"
                  className="p-1 rounded-md text-zinc-500 opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Account Card */}
      <div className="pt-1">
        {user ? (
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-zinc-900/70 border border-zinc-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {user.displayName || "Thành viên"}
                </p>
                <p className="text-[10px] text-zinc-400 truncate">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              title="Đăng xuất"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs transition-colors"
          >
            <LogIn className="w-4 h-4" />
            Đăng nhập / Đăng ký
          </button>
        )}
      </div>
    </aside>
  );
}
