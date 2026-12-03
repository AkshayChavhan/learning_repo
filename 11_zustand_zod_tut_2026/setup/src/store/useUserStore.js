// src/store/useUserStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

// Global store: state + actions together. persist = saved in localStorage.
export const useUserStore = create(
  persist(
    (set) => ({
      users: [],
      addUser: (user) =>
        set((state) => ({ users: [...state.users, { id: crypto.randomUUID(), ...user }] })),
      removeUser: (id) =>
        set((state) => ({ users: state.users.filter((u) => u.id !== id) })),
      clearUsers: () => set({ users: [] }),
    }),
    { name: "users-storage" } // localStorage key
  )
);
