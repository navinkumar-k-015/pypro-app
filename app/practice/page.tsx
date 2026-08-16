"use client";

import { useState, useEffect, useCallback } from "react";
import { useUserStore } from "@/store/userStore";
import { useProgressStore } from "@/store/progressStore";
import { XP_REWARDS } from "@/lib/gamification";

const MCQ_QUESTIONS = [
    {
        id: "q1", question: "What is the output of `type([])` in Python?",
        options: ["<class 'array'>", "<class 'list'>", "<class 'tuple'>", "<class 'dict'>"],
        answer: 1, explanation: "Square brackets `[]` create a list. `type([])` returns `<class 'list'>`."
    },
    {
        id: "q2", question: "Which keyword is used to define a generator function?",
        options: ["return", "yield", "async", "lambda"],
        answer: 1, explanation: "`yield` makes a function a generator, which lazily produces values."
    },
    {
        id: "q3", question: "What does `*args` capture in a function?",
        options: ["Keyword arguments as a dict", "Positional arguments as a tuple", "All arguments as a list", "Only the first argument"],
        answer: 1, explanation: "`*args` collects extra positional arguments into a tuple."
    },
    {
        id: "q4", question: "Which data structure uses LIFO order?",
        options: ["Queue", "Stack", "Heap", "Linked List"],
        answer: 1, explanation: "Stack follows Last-In, First-Out. Python lists can act as stacks with `.append()` and `.pop()`."
    },
    {
        id: "q5", question: "What is a decorator in Python?",
        options: ["A design pattern for UI", "A function that wraps another function", "A class attribute", "A module import"],
        answer: 1, explanation: "Decorators wrap functions to add behavior without modifying the original code."
    },
    {
        id: "q6", question: "What does `__init__` do in a Python class?",
        options: ["Destroys the object", "Initializes object attributes (constructor)", "Creates class methods", "Defines class inheritance"],
        answer: 1, explanation: "`__init__` is the constructor called when a new instance is created."
    },
    {
        id: "q7", question: "What is the GIL in Python?",
        options: ["Global Input Layer", "Global Interpreter Lock", "Generic Iteration Logic", "Graph Interface Library"],
        answer: 1, explanation: "The GIL (Global Interpreter Lock) prevents multiple threads from executing Python bytecode simultaneously."
    },
    {
        id: "q8", question: "Which HTTP method is idempotent and safe?",
        options: ["POST", "DELETE", "PUT", "GET"],
        answer: 3, explanation: "GET is both safe (no side effects) and idempotent (same result on repeated calls)."
    },
    {
        id: "q9", question: "What is time complexity of dict lookup in Python?",
        options: ["O(n)", "O(log n)", "O(1) average", "O(n²)"],
        answer: 2, explanation: "Python dicts use hash tables, giving O(1) average-case lookup."
    },
    {
        id: "q10", question: "What does `asyncio.gather()` do?",
        options: ["Runs coroutines one by one", "Collects garbage", "Runs coroutines concurrently", "Merges event loops"],
        answer: 2, explanation: "`asyncio.gather()` schedules multiple coroutines to run concurrently."
    },
];

const CODING_CHALLENGES = [
    {
        id: "c1",
        title: "Reverse a String",
        difficulty: "Easy",
        description: "Write a Python function that reverses a string without using the built-in `[::-1]` slice.",
        hint: "Think about iterating through the string from end to start, or using a stack.",
        starterCode: "def reverse_string(s: str) -> str:\n    # Your code here\n    pass\n\n# Test\nprint(reverse_string('hello'))  # Expected: 'olleh'",
        tags: ["strings", "loops"],
    },
    {
        id: "c2",
        title: "Two Sum",
        difficulty: "Easy",
        description: "Given an array of integers and a target, return indices of two numbers that add up to the target.",
        hint: "Use a hash map (dict) to store seen numbers and their indices for O(n) solution.",
        starterCode: "def two_sum(nums: list[int], target: int) -> list[int]:\n    # Your code here\n    pass\n\n# Test\nprint(two_sum([2,7,11,15], 9))  # Expected: [0, 1]",
        tags: ["arrays", "hash-map"],
    },
    {
        id: "c3",
        title: "Check Palindrome",
        difficulty: "Easy",
        description: "Determine if a string is a palindrome (reads the same forwards and backwards, ignoring case).",
        hint: "Compare the string with its reverse, or use two pointers from start and end.",
        starterCode: "def is_palindrome(s: str) -> bool:\n    # Your code here\n    pass\n\n# Test\nprint(is_palindrome('racecar'))  # Expected: True\nprint(is_palindrome('hello'))    # Expected: False",
        tags: ["strings", "two-pointers"],
    },
];

type Mode = "menu" | "mcq" | "coding" | "mcq-result";

export default function PracticePage() {
    const [mode, setMode] = useState<Mode>("menu");
    const [currentQ, setCurrentQ] = useState(0);
    const [selected, setSelected] = useState<number | null>(null);
    const [showExplanation, setShowExplanation] = useState(false);
    const [score, setScore] = useState(0);
    const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
    const [activeCoding, setActiveCoding] = useState(0);

    const { addXP, incrementCorrectAnswers } = useUserStore();
    const { completeTask, logActivity } = useProgressStore();

    // Timer for MCQ
    useEffect(() => {
        if (mode !== "mcq") return;
        const timer = setInterval(() => {
            setTimeLeft((t) => {
                if (t <= 1) {
                    clearInterval(timer);
                    setMode("mcq-result");
                    return 0;
                }
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [mode]);

    const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

    const startMCQ = () => {
        setCurrentQ(0);
        setSelected(null);
        setShowExplanation(false);
        setScore(0);
        setTimeLeft(300);
        setMode("mcq");
    };

    const handleAnswer = (idx: number) => {
        if (selected !== null) return;
        setSelected(idx);
        setShowExplanation(true);
        const correct = idx === MCQ_QUESTIONS[currentQ].answer;
        if (correct) {
            setScore((s) => s + 1);
            incrementCorrectAnswers();
            addXP(XP_REWARDS.mcq_correct);
        }
    };

    const nextQuestion = useCallback(() => {
        if (currentQ + 1 >= MCQ_QUESTIONS.length) {
            if (score === MCQ_QUESTIONS.length) addXP(XP_REWARDS.mcq_perfect_set);
            completeTask("task-mcq");
            logActivity(1);
            setMode("mcq-result");
        } else {
            setCurrentQ((q) => q + 1);
            setSelected(null);
            setShowExplanation(false);
        }
    }, [currentQ, score, addXP, completeTask, logActivity]);

    const q = MCQ_QUESTIONS[currentQ];
    const challenge = CODING_CHALLENGES[activeCoding];

    return (
        <div className="space-y-4 animate-fade-in">
            {mode === "menu" && (
                <>
                    <div className="mb-4">
                        <h1 className="font-headline text-2xl font-bold text-on-surface">Practice Arena</h1>
                        <p className="font-body text-sm text-on-surface-variant mt-1">Sharpen your Python skills</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* MCQ Card */}
                        <button
                            onClick={startMCQ}
                            className="bento-card rounded-2xl p-6 text-left hover:border-primary/30 transition-all duration-200 group"
                        >
                            <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>quiz</span>
                            </div>
                            <h3 className="font-title text-lg font-semibold text-on-surface">Speed MCQs</h3>
                            <p className="font-body text-sm text-on-surface-variant mt-1">10 timed questions · 5 minutes</p>
                            <div className="flex gap-2 mt-3">
                                <span className="bg-primary/10 border border-primary/20 text-primary font-mono text-xs px-2 py-0.5 rounded-full">+{XP_REWARDS.mcq_correct} XP/correct</span>
                                <span className="bg-tertiary/10 border border-tertiary/20 text-tertiary font-mono text-xs px-2 py-0.5 rounded-full">Timer</span>
                            </div>
                        </button>

                        {/* Coding Challenges */}
                        <div className="bento-card rounded-2xl p-6">
                            <div className="w-12 h-12 rounded-2xl bg-secondary/20 flex items-center justify-center mb-4">
                                <span className="material-symbols-outlined text-secondary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>terminal</span>
                            </div>
                            <h3 className="font-title text-lg font-semibold text-on-surface">Coding Challenges</h3>
                            <p className="font-body text-sm text-on-surface-variant mt-1">Read problems, study patterns</p>
                            <div className="flex gap-2 mt-3 flex-wrap">
                                {CODING_CHALLENGES.map((c, i) => (
                                    <button key={c.id} onClick={() => { setActiveCoding(i); setMode("coding"); }}
                                        className="bg-secondary/10 border border-secondary/20 text-secondary font-mono text-xs px-3 py-1 rounded-full hover:bg-secondary/20 transition-all">
                                        {c.title}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {mode === "mcq" && (
                <div className="max-w-2xl mx-auto space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <span className="section-label">Question {currentQ + 1}/{MCQ_QUESTIONS.length}</span>
                            <div className="mt-1 h-1.5 w-48 bg-surface-container-highest rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${((currentQ + 1) / MCQ_QUESTIONS.length) * 100}%` }} />
                            </div>
                        </div>
                        <div className={`flex items-center gap-1 font-mono text-sm font-bold px-3 py-1 rounded-full border ${timeLeft < 60 ? "text-error border-error/30 bg-error/10" : "text-tertiary border-tertiary/30 bg-tertiary/10"}`}>
                            <span className="material-symbols-outlined text-sm">timer</span>
                            {formatTime(timeLeft)}
                        </div>
                    </div>

                    {/* Question */}
                    <div className="bento-card rounded-2xl p-6">
                        <h2 className="font-title text-base font-semibold text-on-surface mb-4">{q.question}</h2>
                        <div className="space-y-2">
                            {q.options.map((opt, i) => {
                                let cls = "bento-card rounded-xl p-3 text-left w-full font-body text-sm transition-all duration-200";
                                if (selected === null) cls += " hover:border-primary/40 cursor-pointer";
                                if (selected !== null && i === q.answer) cls += " border-secondary bg-secondary/10 text-secondary";
                                else if (selected === i && i !== q.answer) cls += " border-error bg-error/10 text-error";
                                else if (selected !== null) cls += " opacity-50";
                                return (
                                    <button key={i} className={cls} onClick={() => handleAnswer(i)}>
                                        <span className="font-mono text-xs mr-2 opacity-60">{String.fromCharCode(65 + i)}.</span>
                                        {opt}
                                    </button>
                                );
                            })}
                        </div>

                        {showExplanation && (
                            <div className="mt-4 p-3 rounded-xl bg-surface-container border border-outline-variant/30 animate-fade-in">
                                <p className="font-mono text-xs text-on-surface-variant">{q.explanation}</p>
                            </div>
                        )}

                        {selected !== null && (
                            <button onClick={nextQuestion}
                                className="tactile-button mt-4 w-full bg-primary text-on-primary rounded-xl py-3 font-title text-sm font-semibold">
                                {currentQ + 1 >= MCQ_QUESTIONS.length ? "See Results" : "Next Question →"}
                            </button>
                        )}
                    </div>
                </div>
            )}

            {mode === "mcq-result" && (
                <div className="max-w-lg mx-auto text-center space-y-6 animate-slide-up">
                    <div className="text-6xl">{score >= 8 ? "🏆" : score >= 5 ? "🎯" : "💪"}</div>
                    <div>
                        <h2 className="font-headline text-2xl font-bold text-on-surface">Quiz Complete!</h2>
                        <p className="font-mono text-4xl font-bold text-gradient-primary mt-2">{score}/{MCQ_QUESTIONS.length}</p>
                        <p className="font-body text-sm text-on-surface-variant mt-1">
                            {score === MCQ_QUESTIONS.length ? "Perfect score! +30 bonus XP" : `+${score * XP_REWARDS.mcq_correct} XP earned`}
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={startMCQ} className="tactile-button bento-card rounded-2xl py-4 font-title text-sm font-semibold text-primary border border-primary/20">
                            Try Again
                        </button>
                        <button onClick={() => setMode("menu")} className="tactile-button bg-primary text-on-primary rounded-2xl py-4 font-title text-sm font-semibold">
                            Back to Menu
                        </button>
                    </div>
                </div>
            )}

            {mode === "coding" && (
                <div className="max-w-2xl mx-auto space-y-4 animate-fade-in">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setMode("menu")} className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high transition-colors">
                            <span className="material-symbols-outlined text-on-surface-variant">arrow_back</span>
                        </button>
                        <div>
                            <span className={`font-mono text-xs px-2 py-0.5 rounded-full border ${challenge.difficulty === "Easy" ? "text-secondary border-secondary/30 bg-secondary/10" : "text-tertiary border-tertiary/30 bg-tertiary/10"}`}>
                                {challenge.difficulty}
                            </span>
                            <h2 className="font-headline text-xl font-bold text-on-surface mt-1">{challenge.title}</h2>
                        </div>
                    </div>

                    <div className="bento-card rounded-2xl p-5 space-y-4">
                        <div>
                            <span className="section-label">Problem</span>
                            <p className="font-body text-sm text-on-surface mt-2">{challenge.description}</p>
                        </div>
                        <div>
                            <span className="section-label">Hint</span>
                            <p className="font-body text-sm text-on-surface-variant mt-2 italic">{challenge.hint}</p>
                        </div>
                        <div>
                            <span className="section-label">Starter Code</span>
                            <pre className="code-block mt-2 text-xs overflow-x-auto font-mono text-secondary-fixed whitespace-pre-wrap">
                                {challenge.starterCode}
                            </pre>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {challenge.tags.map((t) => (
                                <span key={t} className="bg-surface-container px-2 py-0.5 rounded-full font-mono text-[10px] text-on-surface-variant border border-outline-variant/30">{t}</span>
                            ))}
                        </div>
                        <div className="flex gap-3">
                            {CODING_CHALLENGES.map((c, i) => (
                                <button key={c.id} onClick={() => setActiveCoding(i)}
                                    className={`font-mono text-xs px-3 py-1 rounded-full border transition-all ${activeCoding === i ? "bg-primary text-on-primary border-primary" : "border-outline-variant/30 text-on-surface-variant hover:border-primary/30"}`}>
                                    {c.title}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
