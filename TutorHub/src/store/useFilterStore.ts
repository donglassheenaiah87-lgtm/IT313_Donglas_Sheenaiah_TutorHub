import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { FilterCategory } from '@/types/tutoring';

type FilterState = {
  searchQuery: string;
  selectedCategory: FilterCategory;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: FilterCategory) => void;
  clearFilters: () => void;
};

export const FILTER_STORE_KEY = 'tutorhub:filter:v1';

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      searchQuery: '',
      selectedCategory: 'All',
      setSearchQuery: (query) => set({ searchQuery: query }),
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      clearFilters: () => set({ searchQuery: '', selectedCategory: 'All' }),
    }),
    {
      name: FILTER_STORE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        searchQuery: state.searchQuery,
        selectedCategory: state.selectedCategory,
      }),
    },
  ),
);
