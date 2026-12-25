"use client";

import { Cloud, LogIn, X } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";

export function AuthModal() {
  const modalOpen = useAuthStore((s) => s.modalOpen);
  const setModalOpen = useAuthStore((s) => s.setModalOpen);
  const isConfigured = useAuthStore((s) => s.isConfigured);
  const error = useAuthStore((s) => s.error);
  const signInGoogle = useAuthStore((s) => s.signInGoogle);
  const signInEmail = useAuthStore((s) => s.signInEmail);
  const signUpEmail = useAuthStore((s) => s.signUpEmail);

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!modalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setSubmitting(true);
    if (mode === "signin") {
      await signInEmail(email.trim(), password);
    } else {
      await signUpEmail(email.trim(), password);
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-zinc-950 border border-zinc-800 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {mode === "signin" ? "Đăng nhập tài khoản" : "Đăng ký tài khoản mới"}
              </h2>
              <p className="text-xs text-zinc-400">
                Đồng bộ thư viện, playlist & yêu thích lên Cloud
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!isConfigured ? (
          <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 text-xs text-amber-200 space-y-2">
            <p className="font-semibold">Chưa cấu hình biến môi trường Firebase</p>
            <p className="text-amber-300/80 leading-relaxed">
              Sao chép <code className="px-1 py-0.5 bg-black/40 rounded">.env.example</code> thành{" "}
              <code className="px-1 py-0.5 bg-black/40 rounded">.env.local</code> và điền các
              khóa <code className="px-1 py-0.5 bg-black/40 rounded">NEXT_PUBLIC_FIREBASE_*</code>{" "}
              từ Firebase Console, sau đó khởi động lại server.
            </p>
          </div>
        ) : (
          <>
            {error && (
              <div className="rounded-xl bg-red-500/15 border border-red-500/30 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={() => void signInGoogle()}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" /> Tiếp tục với Google
            </button>

            <div className="flex items-center gap-3 text-[11px] text-zinc-500">
              <div className="flex-1 h-px bg-zinc-800" />
              hoặc bằng Email
              <div className="flex-1 h-px bg-zinc-800" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mật khẩu (tối thiểu 6 ký tự)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold text-sm transition-colors"
              >
                {mode === "signin" ? "Đăng nhập" : "Tạo tài khoản"}
              </button>
            </form>

            <p className="text-center text-xs text-zinc-400">
              {mode === "signin" ? "Chưa có tài khoản?" : "Đã có tài khoản?"}{" "}
              <button
                type="button"
                onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                className="text-emerald-400 hover:underline font-medium"
              >
                {mode === "signin" ? "Đăng ký ngay" : "Đăng nhập"}
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
