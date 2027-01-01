import { create } from "zustand";

// Format-agnostic outline entry. PDF.js types never enter the store,
// so other document formats can feed the same panel later.
export type OutlineEntry = {
  title: string;
  page: number; // 1-based page number
  children: OutlineEntry[];
};

type TableOfContentsState = {
  entries: OutlineEntry[];
  setEntries: (entries: OutlineEntry[]) => void;
  clear: () => void;
};

export const useTableOfContentsStore = create<TableOfContentsState>((set) => ({
  entries: [],
  setEntries: (entries) => set({ entries }),
  clear: () => set({ entries: [] }),
}));
