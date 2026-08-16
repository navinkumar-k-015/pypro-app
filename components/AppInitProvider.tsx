"use client";

import { useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { useUserStore } from "@/store/userStore";
import { useProgressStore } from "@/store/progressStore";
import { XP_REWARDS } from "@/lib/gamification";
import type { DailyTask } from "@/store/progressStore";

const DEFAULT_DAILY_TASKS: DailyTask[] = [
    {
        id: "task-module",
        title: "Concept Module",
        description: "Study today's Python topic",
        type: "module",
        status: "pending",
        xp: XP_REWARDS.complete_module,
    },
    {
        id: "task-mcq",
        title: "10 Speed MCQs",
        description: "Timed multiple-choice questions",
        type: "quiz",
        status: "pending",
        xp: XP_REWARDS.mcq_perfect_set,
    },
    {
        id: "task-coding",
        title: "Practical Coding",
        description: "Solve a coding challenge",
        type: "coding",
        status: "pending",
        xp: XP_REWARDS.complete_module,
    },
    {
        id: "task-revision",
        title: "Spaced Revision",
        description: "Review due flashcards",
        type: "revision",
        status: "pending",
        xp: XP_REWARDS.complete_daily_tasks,
    },
];

export function AppInitProvider({ children }: { children: React.ReactNode }) {
    const { userId, initUser, updateStreak, addXP } = useUserStore();
    const { initDailyTasks, todayDate } = useProgressStore();

    useEffect(() => {
        // Initialize user with device UUID
        if (!userId) {
            const deviceId = uuidv4();
            initUser(deviceId);
        }

        // Update streak and award daily login XP
        const today = new Date().toDateString();
        const stored = localStorage.getItem("pypro-last-login");
        if (stored !== today) {
            updateStreak();
            addXP(XP_REWARDS.daily_login);
            localStorage.setItem("pypro-last-login", today);
        }

        // Initialize daily tasks if new day
        initDailyTasks(DEFAULT_DAILY_TASKS);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <>{children}</>;
}
