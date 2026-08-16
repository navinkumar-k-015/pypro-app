export type BadgeId =
    | "week_warrior"
    | "quiz_master"
    | "python_initiate"
    | "memory_keeper"
    | "diamond_coder"
    | "speed_demon"
    | "comeback_kid";

export interface Badge {
    id: BadgeId;
    name: string;
    description: string;
    icon: string;
    xpThreshold?: number;
}

export const BADGES: Record<BadgeId, Badge> = {
    week_warrior: {
        id: "week_warrior",
        name: "Week Warrior",
        description: "Maintain a 7-day streak",
        icon: "🔥",
    },
    quiz_master: {
        id: "quiz_master",
        name: "Quiz Master",
        description: "Answer 100 MCQs correctly",
        icon: "🧠",
    },
    python_initiate: {
        id: "python_initiate",
        name: "Python Initiate",
        description: "Complete all basics modules",
        icon: "🐍",
    },
    memory_keeper: {
        id: "memory_keeper",
        name: "Memory Keeper",
        description: "Review 50 flashcards",
        icon: "📚",
    },
    diamond_coder: {
        id: "diamond_coder",
        name: "Diamond Coder",
        description: "Maintain a 30-day streak",
        icon: "💎",
    },
    speed_demon: {
        id: "speed_demon",
        name: "Speed Demon",
        description: "Complete a quiz in under 2 minutes",
        icon: "⚡",
    },
    comeback_kid: {
        id: "comeback_kid",
        name: "Comeback Kid",
        description: "Return after a 3-day break",
        icon: "💪",
    },
};

export const XP_REWARDS = {
    daily_login: 10,
    complete_module: 100,
    mcq_correct: 3,
    mcq_perfect_set: 30,
    flashcard_review: 5,
    complete_daily_tasks: 50,
} as const;

export function calculateLevel(xp: number): { level: number; progress: number; nextLevelXp: number } {
    const levelThresholds = [0, 100, 250, 500, 900, 1400, 2000, 2750, 3600, 4600, 6000];
    let level = 1;
    for (let i = 1; i < levelThresholds.length; i++) {
        if (xp >= levelThresholds[i]) level = i + 1;
        else break;
    }
    const currentThreshold = levelThresholds[Math.min(level - 1, levelThresholds.length - 1)];
    const nextThreshold = levelThresholds[Math.min(level, levelThresholds.length - 1)];
    const progress = nextThreshold === currentThreshold
        ? 100
        : ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100;
    return { level: Math.min(level, 10), progress: Math.min(Math.round(progress), 100), nextLevelXp: nextThreshold };
}

export function checkEarnedBadges(
    stats: { streak: number; correctAnswers: number; flashcardsReviewed: number; modulesCompleted: string[] },
    existingBadges: BadgeId[]
): BadgeId[] {
    const earned: BadgeId[] = [];
    if (stats.streak >= 7 && !existingBadges.includes("week_warrior")) earned.push("week_warrior");
    if (stats.streak >= 30 && !existingBadges.includes("diamond_coder")) earned.push("diamond_coder");
    if (stats.correctAnswers >= 100 && !existingBadges.includes("quiz_master")) earned.push("quiz_master");
    if (stats.flashcardsReviewed >= 50 && !existingBadges.includes("memory_keeper")) earned.push("memory_keeper");
    return earned;
}
