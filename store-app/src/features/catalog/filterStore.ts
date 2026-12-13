import { create } from "zustand";
import type { EditLabel } from "@/types/api";

export type CatalogSortOption = "createdAt,desc" | "price,asc" | "price,desc";

export interface CatalogFilterState {
  q: string;
  categorySlug?: string;
  editionCode?: "1023" | "1201";
  editLabel?: EditLabel;
  minPrice?: number;
  maxPrice?: number;
  sort: CatalogSortOption;
  setFilter: (
    patch: Partial<
      Pick<
        CatalogFilterState,
        "q" | "categorySlug" | "editionCode" | "editLabel" | "minPrice" | "maxPrice" | "sort"
      >
    >,
  ) => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS = {
  q: "",
  categorySlug: undefined,
  editionCode: undefined,
  editLabel: undefined,
  minPrice: undefined,
  maxPrice: undefined,
  sort: "createdAt,desc" as CatalogSortOption,
};

export const useFilterStore = create<CatalogFilterState>((set) => ({
  ...DEFAULT_FILTERS,
  setFilter: (patch) => set((state) => ({ ...state, ...patch })),
  resetFilters: () => set({ ...DEFAULT_FILTERS }),
}));
