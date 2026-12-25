"use client";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { create } from "zustand";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/config";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  modalOpen: boolean;
  isConfigured: boolean;

  initAuth: () => void;
  setModalOpen: (open: boolean) => void;
  signInGoogle: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

let authSubscribed = false;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  error: null,
  modalOpen: false,
  isConfigured: isFirebaseConfigured,

  initAuth: () => {
    if (authSubscribed || typeof window === "undefined") return;
    authSubscribed = true;

    const auth = getFirebaseAuth();
    if (!auth) {
      set({ loading: false, isConfigured: false });
      return;
    }

    onAuthStateChanged(auth, (user) => {
      set({ user, loading: false, isConfigured: true });
    });
  },

  setModalOpen: (open) => set({ modalOpen: open, error: null }),

  signInGoogle: async () => {
    const auth = getFirebaseAuth();
    if (!auth) {
      set({ error: "Chưa cấu hình Firebase trong .env.local" });
      return;
    }
    set({ error: null });
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      set({ modalOpen: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Đăng nhập Google thất bại" });
    }
  },

  signInEmail: async (email, password) => {
    const auth = getFirebaseAuth();
    if (!auth) {
      set({ error: "Chưa cấu hình Firebase trong .env.local" });
      return;
    }
    set({ error: null });
    try {
      await signInWithEmailAndPassword(auth, email, password);
      set({ modalOpen: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Đăng nhập thất bại" });
    }
  },

  signUpEmail: async (email, password) => {
    const auth = getFirebaseAuth();
    if (!auth) {
      set({ error: "Chưa cấu hình Firebase trong .env.local" });
      return;
    }
    set({ error: null });
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      set({ modalOpen: false });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Đăng ký thất bại" });
    }
  },

  logout: async () => {
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
  },

  clearError: () => set({ error: null }),
}));
