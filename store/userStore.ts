"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BadgeId } from "@/lib/gamification";
import { calculateLevel } from "@/lib/gamification";

interface UserState {
    userId: string | null;
    name: string;
    xp: number;
    streak: number;
    lastActiveDate: string | null;
    badges: BadgeId[];
    correctAnswers: number;
    flashcardsReviewed: number;
    level: number;
    levelProgress: number;

    // Actions
    initUser: (deviceId: string, name?: string) => void;
    addXP: (amount: number) => void;
    updateStreak: () => void;
    earnBadge: (badge: BadgeId) => void;
    incrementCorrectAnswers: (count?: number) => void;
    incrementFlashcardsReviewed: (count?: number) => void;
    setName: (name: string) => void;
}

export const useUserStore = create<UserState>()(
    persist(
        (set, get) => ({
            userId: null,
            name: "Learner",
            xp: 0,
            streak: 0,
            lastActiveDate: null,
            badges: [],
            correctAnswers: 0,
            flashcardsReviewed: 0,
            level: 1,
            levelProgress: 0,

            initUser: (deviceId, name) => {
                set((state) => ({
                    userId: state.userId ?? deviceId,
                    name: name ?? state.name,
                }));
            },

            addXP: (amount) => {
                set((state) => {
                    const newXP = state.xp + amount;
                    const { level, progress } = calculateLevel(newXP);
                    return { xp: newXP, level, levelProgress: progress };
                });
            },

            updateStreak: () => {
                const today = new Date().toDateString();
                const { lastActiveDate } = get();
                if (lastActiveDate === today) return;

                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);

                set((state) => ({
                    streak:
                        state.lastActiveDate === yesterday.toDateString()
                            ? state.streak + 1
                            : 1,
                    lastActiveDate: today,
                }));
            },

            earnBadge: (badge) => {
                set((state) => ({
                    badges: state.badges.includes(badge)
                        ? state.badges
                        : [...state.badges, badge],
                }));
            },

            incrementCorrectAnswers: (count = 1) => {
                set((state) => ({ correctAnswers: state.correctAnswers + count }));
            },

            incrementFlashcardsReviewed: (count = 1) => {
                set((state) => ({
                    flashcardsReviewed: state.flashcardsReviewed + count,
                }));
            },

            setName: (name) => set({ name }),
        }),
        {
            name: "pypro-user-store",
        }
    )
);
