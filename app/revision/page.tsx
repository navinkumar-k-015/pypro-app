"use client";

import { useState, useCallback } from "react";
import { useUserStore } from "@/store/userStore";
import { useProgressStore } from "@/store/progressStore";
import { XP_REWARDS } from "@/lib/gamification";

const FLASHCARDS = [
    {
        id: "f1", category: "oop",
        front: "What is the difference between `@classmethod` and `@staticmethod`?",
        back: "`@classmethod` receives `cls` (the class) as the first arg and can access/modify class state. `@staticmethod` receives no implicit first arg — it's just a regular function namespaced to the class.",
        hint: "Think about which one can access the class itself.",
    },
    {
        id: "f2", category: "basics",
        front: "What is the difference between a list and a tuple?",
        back: "Lists are mutable (can be changed). Tuples are immutable (cannot be changed after creation). Tuples are faster and can be used as dict keys.",
        hint: "Think: mutable vs immutable.",
    },
    {
        id: "f3", category: "advanced",
        front: "Explain the Python `__slots__` optimization.",
        back: "`__slots__` replaces the default instance `__dict__` with a fixed set of attributes. This reduces memory usage per object by ~40% and speeds up attribute access. Trade-off: no dynamic attributes.",
        hint: "Think about memory layout of a class instance.",
    },
    {
        id: "f4", category: "concurrency",
        front: "What is the difference between `threading` and `multiprocessing` in Python?",
        back: "`threading` shares memory but is limited by the GIL (best for I/O-bound tasks). `multiprocessing` spawns separate processes with their own memory (best for CPU-bound tasks).",
        hint: "GIL is the key concept here.",
    },
    {
        id: "f5", category: "data-structures",
        front: "What is the time complexity of inserting into a Python dict?",
        back: "O(1) average case. Python dicts are hash tables. Worst case is O(n) due to hash collisions, but this is extremely rare with Python's hash randomization.",
        hint: "Hash tables → O(1).",
    },
    {
        id: "f6", category: "functions",
        front: "What is a closure in Python?",
        back: "A closure is a nested function that remembers the variables from its enclosing scope even after that scope has finished executing. Created when a function returns another function.",
        hint: "It 'closes over' variables from outer scope.",
    },
    {
        id: "f7", category: "basics",
        front: "What does `is` vs `==` compare in Python?",
        back: "`==` compares values (equality). `is` compares identity (same object in memory). `a is b` means `id(a) == id(b)`. Common trap: small integers and interned strings may share identity.",
        hint: "Value equality vs. object identity.",
    },
    {
        id: "f8", category: "advanced",
        front: "Explain Python's `@property` decorator.",
        back: "`@property` lets you define a method that is accessed like an attribute (no `()`). It enables computed attributes, validation on assignment (`@x.setter`), and encapsulation without breaking the API.",
        hint: "Getter/setter/deleter pattern made Pythonic.",
    },
];

const CATEGORY_COLORS: Record<string, string> = {
    oop: "bg-primary/10 text-primary border-primary/20",
    basics: "bg-secondary/10 text-secondary border-secondary/20",
    advanced: "bg-tertiary/10 text-tertiary border-tertiary/20",
    concurrency: "bg-error/10 text-error border-error/20",
    functions: "bg-primary/10 text-primary border-primary/20",
    "data-structures": "bg-secondary/10 text-secondary border-secondary/20",
};

type FilterCategory = "all" | string;

export default function RevisionPage() {
    const [activeCard, setActiveCard] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [reviewed, setReviewed] = useState<Set<string>>(new Set());
    const [filterCat, setFilterCat] = useState<FilterCategory>("all");
    const [showHint, setShowHint] = useState(false);

    const { addXP, incrementFlashcardsReviewed } = useUserStore();
    const { completeTask, logActivity } = useProgressStore();

    const categories = ["all", ...Array.from(new Set(FLASHCARDS.map((f) => f.category)))];
    const filtered = filterCat === "all" ? FLASHCARDS : FLASHCARDS.filter((f) => f.category === filterCat);
    const card = filtered[activeCard % filtered.length];

    const handleFlip = () => {
        setFlipped((f) => !f);
        setShowHint(false);
    };

    const handleRate = useCallback((quality: number) => {
        if (!reviewed.has(card.id)) {
            setReviewed((prev) => new Set([...prev, card.id]));
            addXP(XP_REWARDS.flashcard_review);
            incrementFlashcardsReviewed();
            logActivity(1);
            if (reviewed.size + 1 >= filtered.length) {
                completeTask("task-revision");
            }
        }
        setFlipped(false);
        setShowHint(false);
        setActiveCard((n) => (n + 1) % filtered.length);
    }, [card.id, reviewed, filtered.length, addXP, incrementFlashcardsReviewed, logActivity, completeTask]);

    const goTo = (dir: 1 | -1) => {
        setFlipped(false);
        setShowHint(false);
        setActiveCard((n) => (n + dir + filtered.length) % filtered.length);
    };

    return (
        <div className="space-y-5 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-headline text-2xl font-bold text-on-surface">Revision Vault</h1>
                    <p className="font-body text-sm text-on-surface-variant mt-1">
                        {reviewed.size}/{FLASHCARDS.length} reviewed today
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-secondary/10 border border-secondary/20 rounded-full px-3 py-1">
                    <span className="text-secondary font-mono text-xs font-semibold">+{XP_REWARDS.flashcard_review} XP</span>
                    <span className="font-mono text-xs text-on-surface-variant">per card</span>
                </div>
            </div>

            {/* Category Filter */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => { setFilterCat(cat); setActiveCard(0); setFlipped(false); setShowHint(false); }}
                        className={`flex-shrink-0 px-3 py-1.5 rounded-full font-mono text-xs border transition-all ${filterCat === cat
                            ? "bg-primary text-on-primary border-primary"
                            : "border-outline-variant/30 text-on-surface-variant hover:border-primary/30"
                            }`}
                    >
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </button>
                ))}
            </div>

            {/* ── 3D Flashcard ──────────────────────────── */}
            <div className="w-full">
                {/* Scene wrapper — sets the 3D perspective */}
                <div className="flashcard-scene w-full" style={{ height: "280px" }}>
                    {/* Inner — the element that actually rotates */}
                    <div
                        className={`flashcard-inner w-full h-full ${flipped ? "flipped" : ""}`}
                    >
                        {/* ── FRONT ── */}
                        <div
                            className="flashcard-face bento-card rounded-3xl cursor-pointer select-none flex flex-col border border-primary/20"
                            onClick={handleFlip}
                            style={{ padding: "20px 24px" }}
                        >
                            {/* Top row */}
                            <div className="flex items-center justify-between mb-4 flex-shrink-0">
                                <span className={`font-mono text-xs px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[card?.category ?? "basics"] ?? ""}`}>
                                    {card?.category}
                                </span>
                                <span className="font-mono text-xs text-on-surface-variant">{activeCard + 1}/{filtered.length}</span>
                            </div>

                            {/* Question — grows to fill */}
                            <div className="flex-1 flex items-center justify-center px-2">
                                <p className="font-title text-base font-semibold text-on-surface text-center leading-relaxed">
                                    {card?.front}
                                </p>
                            </div>

                            {/* Bottom row */}
                            <div className="flex items-center justify-between flex-shrink-0 mt-4">
                                <button
                                    className="text-on-surface-variant hover:text-primary transition-colors font-mono text-xs flex items-center gap-1"
                                    onClick={(e) => { e.stopPropagation(); setShowHint((h) => !h); }}
                                >
                                    <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>lightbulb</span>
                                    Hint
                                </button>
                                <span className="font-mono text-xs text-on-surface-variant flex items-center gap-1">
                                    <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>touch_app</span>
                                    Tap to flip
                                </span>
                            </div>
                        </div>

                        {/* ── BACK ── */}
                        <div
                            className="flashcard-face flashcard-back bento-card rounded-3xl cursor-pointer select-none flex flex-col border border-secondary/30"
                            onClick={handleFlip}
                            style={{ padding: "20px 24px" }}
                        >
                            {/* Top row */}
                            <div className="flex items-center justify-between mb-4 flex-shrink-0">
                                <span className="section-label text-secondary">Answer</span>
                                <span className="font-mono text-xs text-on-surface-variant">{activeCard + 1}/{filtered.length}</span>
                            </div>

                            {/* Answer — grows to fill */}
                            <div className="flex-1 overflow-y-auto">
                                <p className="font-body text-sm text-on-surface leading-relaxed">
                                    {card?.back}
                                </p>
                            </div>

                            {/* Bottom row */}
                            <div className="flex items-center justify-center gap-1 flex-shrink-0 mt-4">
                                <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: "16px" }}>flip</span>
                                <span className="font-mono text-xs text-on-surface-variant">Tap to flip back</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Hint banner — outside the 3D card so no clipping */}
                {showHint && !flipped && (
                    <div className="mt-3 bg-surface-container border border-tertiary/30 rounded-2xl px-4 py-3 animate-fade-in">
                        <div className="flex items-start gap-2">
                            <span className="material-symbols-outlined text-tertiary flex-shrink-0" style={{ fontSize: "16px" }}>lightbulb</span>
                            <p className="font-mono text-xs text-tertiary italic">{card?.hint}</p>
                        </div>
                    </div>
                )}

                {/* Rating buttons — shown after flip */}
                {flipped && (
                    <div className="mt-4 grid grid-cols-3 gap-3 animate-slide-up">
                        {[
                            { label: "Again", quality: 1, color: "bg-error/20 text-error border-error/30 hover:bg-error/30" },
                            { label: "Hard", quality: 3, color: "bg-tertiary/20 text-tertiary border-tertiary/30 hover:bg-tertiary/30" },
                            { label: "Good", quality: 4, color: "bg-secondary/20 text-secondary border-secondary/30 hover:bg-secondary/30" },
                        ].map(({ label, quality, color }) => (
                            <button
                                key={label}
                                onClick={() => handleRate(quality)}
                                className={`py-3 rounded-2xl font-title text-sm font-semibold border transition-all active:scale-95 ${color}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                )}

                {/* Prev / Next */}
                {!flipped && (
                    <div className="mt-4 flex gap-3">
                        <button
                            onClick={() => goTo(-1)}
                            className="flex-1 py-3 rounded-2xl bento-card font-title text-sm font-semibold text-on-surface-variant hover:text-on-surface border border-outline-variant/30 transition-all flex items-center justify-center gap-1"
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>chevron_left</span>
                            Prev
                        </button>
                        <button
                            onClick={() => goTo(1)}
                            className="flex-1 py-3 rounded-2xl bento-card font-title text-sm font-semibold text-on-surface-variant hover:text-on-surface border border-outline-variant/30 transition-all flex items-center justify-center gap-1"
                        >
                            Next
                            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>chevron_right</span>
                        </button>
                    </div>
                )}
            </div>

            {/* ── All Cards grid ──────────────────────── */}
            <div className="mt-6">
                <h3 className="font-title text-sm font-semibold text-on-surface mb-3">All Cards ({filtered.length})</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filtered.map((c, i) => (
                        <button
                            key={c.id}
                            onClick={() => {
                                setActiveCard(i);
                                setFlipped(false);
                                setShowHint(false);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                            }}
                            className={`bento-card rounded-xl p-3 text-left hover:border-primary/30 transition-all border ${i === activeCard % filtered.length
                                ? "border-primary/40"
                                : reviewed.has(c.id)
                                    ? "border-secondary/20"
                                    : "border-outline-variant/10"
                                }`}
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <span className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full border ${CATEGORY_COLORS[c.category] ?? ""}`}>{c.category}</span>
                                {reviewed.has(c.id) && (
                                    <span className="material-symbols-outlined text-secondary" style={{ fontSize: "14px" }}>check_circle</span>
                                )}
                                {i === activeCard % filtered.length && (
                                    <span className="material-symbols-outlined text-primary" style={{ fontSize: "14px" }}>play_arrow</span>
                                )}
                            </div>
                            <p className="font-body text-xs text-on-surface-variant line-clamp-2">{c.front}</p>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
