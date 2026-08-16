"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TaskStatus = "pending" | "completed";

export interface DailyTask {
    id: string;
    title: string;
    description: string;
    type: "module" | "quiz" | "coding" | "revision";
    status: TaskStatus;
    xp: number;
}

interface ProgressState {
    completedModules: string[];
    todayTasks: DailyTask[];
    todayDate: string | null;
    activityLog: Record<string, number>; // date string → tasks completed
    quizScores: Record<string, { correct: number; total: number }>;

    // Actions
    markModuleComplete: (moduleId: string) => void;
    completeTask: (taskId: string) => void;
    initDailyTasks: (tasks: DailyTask[]) => void;
    logActivity: (count?: number) => void;
    recordQuizScore: (quizSessionId: string, correct: number, total: number) => void;
    getDailyCompletionPercent: () => number;
}

export const useProgressStore = create<ProgressState>()(
    persist(
        (set, get) => ({
            completedModules: [],
            todayTasks: [],
            todayDate: null,
            activityLog: {},
            quizScores: {},

            markModuleComplete: (moduleId) => {
                set((state) => ({
                    completedModules: state.completedModules.includes(moduleId)
                        ? state.completedModules
                        : [...state.completedModules, moduleId],
                }));
            },

            completeTask: (taskId) => {
                set((state) => ({
                    todayTasks: state.todayTasks.map((t) =>
                        t.id === taskId ? { ...t, status: "completed" as TaskStatus } : t
                    ),
                }));
            },

            initDailyTasks: (tasks) => {
                const today = new Date().toDateString();
                const { todayDate } = get();
                // Only reset tasks if it's a new day
                if (todayDate !== today) {
                    set({ todayTasks: tasks, todayDate: today });
                }
            },

            logActivity: (count = 1) => {
                const today = new Date().toDateString();
                set((state) => ({
                    activityLog: {
                        ...state.activityLog,
                        [today]: (state.activityLog[today] ?? 0) + count,
                    },
                }));
            },

            recordQuizScore: (sessionId, correct, total) => {
                set((state) => ({
                    quizScores: {
                        ...state.quizScores,
                        [sessionId]: { correct, total },
                    },
                }));
            },

            getDailyCompletionPercent: () => {
                const { todayTasks } = get();
                if (!todayTasks.length) return 0;
                const done = todayTasks.filter((t) => t.status === "completed").length;
                return Math.round((done / todayTasks.length) * 100);
            },
        }),
        {
            name: "pypro-progress-store",
        }
    )
);
