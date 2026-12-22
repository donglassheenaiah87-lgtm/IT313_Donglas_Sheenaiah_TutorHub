import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type ProfileState = {
  photoUri: string | null;
  reminderIds: Record<string, string>;
  setPhotoUri: (uri: string | null) => void;
  setReminderId: (sessionId: number, notificationId: string | null) => void;
};

export const PROFILE_STORE_KEY = 'tutorhub:profile:v1';

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      photoUri: null,
      reminderIds: {},
      setPhotoUri: (uri) => set({ photoUri: uri }),
      setReminderId: (sessionId, notificationId) =>
        set((state) => {
          const next = { ...state.reminderIds };
          const key = String(sessionId);
          if (notificationId === null) {
            delete next[key];
          } else {
            next[key] = notificationId;
          }
          return { reminderIds: next };
        }),
    }),
    {
      name: PROFILE_STORE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        photoUri: state.photoUri,
        reminderIds: state.reminderIds,
      }),
    },
  ),
);
