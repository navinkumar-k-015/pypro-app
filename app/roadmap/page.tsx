"use client";

import { useProgressStore } from "@/store/progressStore";
import { useUserStore } from "@/store/userStore";
import { XP_REWARDS } from "@/lib/gamification";

const MODULES = [
    {
        id: "m1", order: 1, title: "Python Basics", category: "basics",
        description: "Variables, data types, operators, and basic I/O",
        topics: ["Variables & Types", "Strings", "Lists & Tuples", "Dicts & Sets"],
        duration: "2 hours",
    },
    {
        id: "m2", order: 2, title: "Control Flow", category: "basics",
        description: "if/else, loops, comprehensions, and iterators",
        topics: ["if/elif/else", "for & while loops", "List comprehensions", "Generators"],
        duration: "2.5 hours",
    },
    {
        id: "m3", order: 3, title: "Functions & Scope", category: "functions",
        description: "Functions, closures, decorators, and lambda",
        topics: ["def & return", "args & kwargs", "Closures", "Decorators"],
        duration: "3 hours",
    },
    {
        id: "m4", order: 4, title: "OOP in Python", category: "oop",
        description: "Classes, inheritance, special methods",
        topics: ["Classes & Objects", "Inheritance", "Dunder methods", "ABC & Protocols"],
        duration: "4 hours",
    },
    {
        id: "m5", order: 5, title: "Data Structures", category: "data-structures",
        description: "Stack, Queue, LinkedList, Heap in Python",
        topics: ["Stack & Queue", "LinkedList", "Heap/Priority Queue", "Deque"],
        duration: "4 hours",
    },
    {
        id: "m6", order: 6, title: "Algorithms", category: "algorithms",
        description: "Sorting, searching, complexity analysis",
        topics: ["Big-O Notation", "Sorting algorithms", "Binary Search", "Two Pointers"],
        duration: "5 hours",
    },
    {
        id: "m7", order: 7, title: "Concurrency", category: "advanced",
        description: "Threading, asyncio, multiprocessing",
        topics: ["GIL explained", "threading module", "asyncio & await", "concurrent.futures"],
        duration: "4 hours",
    },
    {
        id: "m8", order: 8, title: "File & Database I/O", category: "backend",
        description: "File handling, SQLite, SQLAlchemy basics",
        topics: ["File reading/writing", "JSON/CSV", "SQLite3", "SQLAlchemy ORM"],
        duration: "3 hours",
    },
    {
        id: "m9", order: 9, title: "REST APIs with FastAPI", category: "backend",
        description: "Build a REST API using FastAPI",
        topics: ["FastAPI basics", "Pydantic models", "CRUD endpoints", "Auth with JWT"],
        duration: "5 hours",
    },
    {
        id: "m10", order: 10, title: "Interview Patterns", category: "interview",
        description: "Common coding patterns asked in interviews",
        topics: ["Sliding window", "Two pointers", "DFS/BFS", "Dynamic programming"],
        duration: "6 hours",
    },
];

const CATEGORY_COLORS: Record<string, string> = {
    basics: "text-secondary border-secondary/30 bg-secondary/10",
    functions: "text-primary border-primary/30 bg-primary/10",
    oop: "text-tertiary border-tertiary/30 bg-tertiary/10",
    "data-structures": "text-secondary border-secondary/30 bg-secondary/10",
    algorithms: "text-primary border-primary/30 bg-primary/10",
    advanced: "text-tertiary border-tertiary/30 bg-tertiary/10",
    backend: "text-secondary border-secondary/30 bg-secondary/10",
    interview: "text-error border-error/30 bg-error/10",
};

export default function RoadmapPage() {
    const { completedModules, markModuleComplete } = useProgressStore();
    const { addXP } = useUserStore();

    const getStatus = (moduleId: string, order: number) => {
        if (completedModules.includes(moduleId)) return "completed";
        const prevCompleted = MODULES.filter((m) => m.order < order).every((m) =>
            completedModules.includes(m.id)
        );
        if (order === 1 || prevCompleted) return "available";
        return "locked";
    };

    const handleStart = (moduleId: string, status: string) => {
        if (status === "available") {
            markModuleComplete(moduleId);
            addXP(XP_REWARDS.complete_module);
        }
    };

    return (
        <div className="space-y-4 animate-fade-in">
            <div className="mb-6">
                <h1 className="font-headline text-2xl font-bold text-on-surface">Learning Roadmap</h1>
                <p className="font-body text-sm text-on-surface-variant mt-1">
                    {completedModules.length}/{MODULES.length} modules completed
                </p>
                {/* Progress bar */}
                <div className="mt-3 h-2 bg-surface-container-highest rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-500"
                        style={{ width: `${(completedModules.length / MODULES.length) * 100}%` }}
                    />
                </div>
            </div>

            {/* Timeline */}
            <div className="relative">
                {/* Vertical line */}
                <div className="absolute left-5 top-0 bottom-0 w-0.5 border-l-2 border-dashed border-outline-variant" />

                <div className="space-y-4">
                    {MODULES.map((mod) => {
                        const status = getStatus(mod.id, mod.order);
                        const isCompleted = status === "completed";
                        const isLocked = status === "locked";

                        return (
                            <div key={mod.id} className="flex gap-4 pl-0">
                                {/* Timeline dot */}
                                <div className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${isCompleted
                                        ? "bg-secondary border-secondary shadow-[0_0_12px_rgba(78,222,163,0.4)]"
                                        : status === "available"
                                            ? "bg-surface-container border-primary animate-pulse-ring"
                                            : "bg-surface-container-high border-outline-variant"
                                    }`}>
                                    {isCompleted ? (
                                        <span className="material-symbols-outlined text-on-secondary text-sm">check</span>
                                    ) : isLocked ? (
                                        <span className="material-symbols-outlined text-outline text-sm">lock</span>
                                    ) : (
                                        <span className="font-mono text-xs text-primary font-bold">{mod.order}</span>
                                    )}
                                </div>

                                {/* Card */}
                                <div className={`flex-1 bento-card rounded-2xl p-4 transition-all duration-200 ${isLocked ? "opacity-50" : "hover:border-outline-variant cursor-pointer"
                                    }`}>
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[mod.category] ?? "text-on-surface-variant"}`}>
                                                    {mod.category}
                                                </span>
                                                <span className="font-mono text-[10px] text-on-surface-variant">{mod.duration}</span>
                                            </div>
                                            <h3 className="font-title text-base font-semibold text-on-surface">{mod.title}</h3>
                                            <p className="font-body text-xs text-on-surface-variant mt-0.5">{mod.description}</p>
                                            <div className="flex flex-wrap gap-1 mt-2">
                                                {mod.topics.map((t) => (
                                                    <span key={t} className="bg-surface-container px-2 py-0.5 rounded-full font-mono text-[10px] text-on-surface-variant border border-outline-variant/30">
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        {!isLocked && (
                                            <button
                                                onClick={() => handleStart(mod.id, status)}
                                                className={`flex-shrink-0 tactile-button px-4 py-2 rounded-xl font-title text-xs font-semibold transition-all ${isCompleted
                                                        ? "bg-secondary/20 text-secondary border border-secondary/30"
                                                        : "bg-primary text-on-primary"
                                                    }`}
                                            >
                                                {isCompleted ? "✓ Done" : "Start"}
                                            </button>
                                        )}
                                    </div>
                                    {!isLocked && !isCompleted && (
                                        <p className="mt-2 font-mono text-[10px] text-tertiary">+{XP_REWARDS.complete_module} XP on completion</p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
