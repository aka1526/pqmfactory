import { create } from "zustand";
export const useEnv = create<any>(() => ({
  env: {
    season: "autumn",
    time: "day",
    weather: "clear",
    hour: 10,
  },
}));
