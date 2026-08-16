"use client";

import { useUserStore } from "@/store/userStore";
import { useProgressStore } from "@/store/progressStore";
import { calculateLevel, BADGES } from "@/lib/gamification";

function SemiGauge({ percent, label }: { percent: number; label: string }) {
    const radius = 70;
    const circumference = Math.PI * radius; // half circle
    const offset = circumference - (percent / 100) * circumference;

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-44 h-24 overflow-hidden">
                <svg width="176" height="96" viewBox="0 0 176 96">
                    {/* Track */}
                    <path
                        d="M 8 88 A 80 80 0 0 1 168 88"
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="12"
                        strokeLinecap="round"
                    />
                    {/* Progress */}
                    <path
                        d="M 8 88 A 80 80 0 0 1 168 88"
                        fill="none"
                        stroke="url(#gauge-grad)"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={`${(percent / 100) * 251.2} 251.2`}
                    />
                    <defs>
                        <linearGradient id="gauge-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#d0bcff" />
                            <stop offset="100%" stopColor="#4edea3" />
                        </linearGradient>
                    </defs>
                </svg>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
                    <span className="font-headline text-3xl font-bold text-gradient-primary">{percent}%</span>
                </div>
            </div>
            <p className="font-mono text-xs text-on-surface-variant mt-1">{label}</p>
        </div>
    );
}

function MiniBarChart({ data }: { data: { label: string; value: number; max: number }[] }) {
    return (
        <div className="space-y-2">
            {data.map((d) => (
                <div key={d.label} className="flex items-center gap-3">
                    <span className="font-mono text-xs text-on-surface-variant w-24 truncate">{d.label}</span>
                    <div className="flex-1 h-2 bg-surface-container-highest rounded-full overflow-hidden">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-700"
                            style={{ width: `${(d.value / d.max) * 100}%` }}
                        />
                    </div>
                    <span className="font-mono text-xs text-primary w-8 text-right">{d.value}</span>
                </div>
            ))}
        </div>
    );
}

export default function AnalyticsPage() {
    const { xp, streak, badges, correctAnswers, flashcardsReviewed, name } = useUserStore();
    const { completedModules, activityLog } = useProgressStore();
    const { level, progress: levelProgress, nextLevelXp } = calculateLevel(xp);

    // Build 52-week heatmap simulation
    const today = new Date();
    const weeks: { date: string; count: number }[][] = [];
    let dayIdx = 0;
    for (let w = 51; w >= 0; w--) {
        const week: { date: string; count: number }[] = [];
        for (let d = 6; d >= 0; d--) {
            const date = new Date(today);
            date.setDate(today.getDate() - (w * 7 + d));
            const key = date.toDateString();
            week.push({ date: key, count: activityLog[key] ?? 0 });
            dayIdx++;
        }
        weeks.push(week);
    }

    const getHeatColor = (count: number) => {
        if (count === 0) return "bg-surface-container-highest";
        if (count <= 1) return "bg-secondary/25";
        if (count <= 2) return "bg-secondary/55";
        return "bg-secondary shadow-[0_0_6px_rgba(78,222,163,0.5)]";
    };

    const totalDaysActive = Object.values(activityLog).filter((v) => v > 0).length;
    const readinessScore = Math.min(100, Math.round(
        (completedModules.length / 10) * 40 +
        (correctAnswers / 100) * 30 +
        (flashcardsReviewed / 50) * 30
    ));

    const topicData = [
        { label: "Basics", value: completedModules.filter((id) => ["m1", "m2"].includes(id)).length, max: 2 },
        { label: "Functions", value: completedModules.filter((id) => ["m3"].includes(id)).length, max: 1 },
        { label: "OOP", value: completedModules.filter((id) => ["m4"].includes(id)).length, max: 1 },
        { label: "Data Struct.", value: completedModules.filter((id) => ["m5"].includes(id)).length, max: 1 },
        { label: "Algorithms", value: completedModules.filter((id) => ["m6"].includes(id)).length, max: 1 },
        { label: "Backend", value: completedModules.filter((id) => ["m8", "m9"].includes(id)).length, max: 2 },
    ];

    return (
        <div className="space-y-5 animate-fade-in">
            <div>
                <h1 className="font-headline text-2xl font-bold text-on-surface">Analytics</h1>
                <p className="font-body text-sm text-on-surface-variant mt-1">Your learning journey at a glance</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                    { label: "Total XP", value: xp.toLocaleString(), icon: "star", color: "text-primary" },
                    { label: "Current Streak", value: `${streak} days`, icon: "local_fire_department", color: "text-tertiary" },
                    { label: "Modules Done", value: `${completedModules.length}/10`, icon: "school", color: "text-secondary" },
                    { label: "Days Active", value: totalDaysActive, icon: "calendar_today", color: "text-primary" },
                ].map((s) => (
                    <div key={s.label} className="bento-card rounded-2xl p-4 text-center">
                        <span className={`material-symbols-outlined ${s.color} text-2xl`} style={{ fontVariationSettings: "'FILL' 1" }}>
                            {s.icon}
                        </span>
                        <p className={`font-headline text-xl font-bold ${s.color} mt-1`}>{s.value}</p>
                        <p className="font-mono text-[10px] text-on-surface-variant">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Interview Readiness + Level */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bento-card rounded-2xl p-5 flex flex-col items-center">
                    <span className="section-label mb-3">Interview Readiness</span>
                    <SemiGauge percent={readinessScore} label="Score based on modules + MCQs + flashcards" />
                </div>
                <div className="bento-card rounded-2xl p-5">
                    <span className="section-label">Level Progress</span>
                    <div className="flex items-center gap-4 mt-4">
                        <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
                            <span className="font-display text-2xl font-extrabold text-gradient-primary">{level}</span>
                        </div>
                        <div className="flex-1">
                            <p className="font-title text-sm font-semibold text-on-surface">{name}</p>
                            <p className="font-mono text-xs text-on-surface-variant">Level {level} · {xp} XP</p>
                            <div className="mt-2 h-2 bg-surface-container-highest rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-500"
                                    style={{ width: `${levelProgress}%` }}
                                />
                            </div>
                            <p className="font-mono text-[10px] text-on-surface-variant mt-1">
                                {xp} / {nextLevelXp} XP to next level
                            </p>
                        </div>
                    </div>

                    {/* Quick stats */}
                    <div className="grid grid-cols-2 gap-3 mt-4">
                        {[
                            { label: "Correct MCQs", value: correctAnswers, icon: "quiz" },
                            { label: "Cards Reviewed", value: flashcardsReviewed, icon: "style" },
                        ].map((s) => (
                            <div key={s.label} className="bg-surface-container rounded-xl p-3 flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary text-sm">{s.icon}</span>
                                <div>
                                    <p className="font-headline text-sm font-bold text-on-surface">{s.value}</p>
                                    <p className="font-mono text-[10px] text-on-surface-variant">{s.label}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Activity Heatmap */}
            <div className="bento-card rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                    <span className="section-label">52-Week Activity</span>
                    <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-on-surface-variant">Less</span>
                        {[0, 1, 2, 3].map((level) => (
                            <div key={level} className={`heatmap-cell ${getHeatColor(level)}`} />
                        ))}
                        <span className="font-mono text-[10px] text-on-surface-variant">More</span>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <div className="flex gap-1 min-w-max">
                        {weeks.map((week, wi) => (
                            <div key={wi} className="flex flex-col gap-1">
                                {week.map((day, di) => (
                                    <div
                                        key={di}
                                        className={`heatmap-cell ${getHeatColor(day.count)} transition-all hover:ring-1 hover:ring-white/20`}
                                        title={`${day.date}: ${day.count} tasks`}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Topic Mastery */}
            <div className="bento-card rounded-2xl p-5">
                <span className="section-label mb-4 block">Topic Mastery</span>
                <MiniBarChart data={topicData} />
            </div>

            {/* Badges */}
            <div className="bento-card rounded-2xl p-5">
                <span className="section-label mb-3 block">Badges ({badges.length}/{Object.keys(BADGES).length})</span>
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-3">
                    {Object.values(BADGES).map((badge) => {
                        const earned = badges.includes(badge.id);
                        return (
                            <div
                                key={badge.id}
                                className={`flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all ${earned
                                    ? "bg-secondary/10 border-secondary/30"
                                    : "bg-surface-container-highest/50 border-outline-variant/20 opacity-40 grayscale"
                                    }`}
                                title={badge.description}
                            >
                                <span className="text-2xl">{badge.icon}</span>
                                <span className="font-mono text-[9px] text-on-surface-variant text-center leading-tight">{badge.name}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
