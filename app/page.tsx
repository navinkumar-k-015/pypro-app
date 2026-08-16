"use client";

import { useProgressStore } from "@/store/progressStore";
import { useUserStore } from "@/store/userStore";
import { calculateLevel } from "@/lib/gamification";
import Link from "next/link";

const DAILY_QUOTE = [
  "Consistency is the DNA of mastery.",
  "Every expert was once a beginner.",
  "Code is poetry. Make it beautiful.",
  "The best time to start was yesterday. The next best is now.",
  "Small steps daily lead to giant leaps yearly.",
];

function ProgressRing({ percent, size = 48, stroke = 5 }: { percent: number; size?: number; stroke?: number }) {
  const radius = (size - stroke * 2) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <svg width={size} height={size} className="progress-ring">
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="transparent"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={stroke}
      />
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="transparent"
        stroke="#dae2fd"
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    </svg>
  );
}

const TASK_ICONS: Record<string, string> = {
  module: "menu_book",
  quiz: "quiz",
  coding: "terminal",
  revision: "style",
};

const TASK_COLORS: Record<string, string> = {
  module: "hover:border-primary/50 group-hover:text-primary",
  quiz: "hover:border-secondary/50 group-hover:text-secondary",
  coding: "hover:border-tertiary/50 group-hover:text-tertiary",
  revision: "hover:border-primary-fixed/50 group-hover:text-primary-fixed",
};

const TASK_ROUTES: Record<string, string> = {
  module: "/roadmap",
  quiz: "/practice",
  coding: "/practice",
  revision: "/revision",
};

export default function HomePage() {
  const { todayTasks, completeTask, getDailyCompletionPercent, activityLog } = useProgressStore();
  const { xp, streak, name } = useUserStore();
  const { level } = calculateLevel(xp);

  const completionPercent = getDailyCompletionPercent();
  const completedCount = todayTasks.filter((t) => t.status === "completed").length;
  const todayQuote = DAILY_QUOTE[new Date().getDay() % DAILY_QUOTE.length];

  // Build mini heatmap (last 28 days)
  const today = new Date();
  const heatmapDays: { date: string; count: number }[] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toDateString();
    heatmapDays.push({ date: key, count: activityLog[key] ?? 0 });
  }

  const getHeatColor = (count: number) => {
    if (count === 0) return "bg-surface-container-highest";
    if (count <= 1) return "bg-secondary/20";
    if (count <= 2) return "bg-secondary/50";
    return "bg-secondary glow-secondary";
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Streak Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary/80 to-secondary/70 p-4 flex items-center justify-between shadow-lg glow-primary">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔥</span>
          <div>
            <h2 className="font-headline text-base font-bold text-on-primary leading-tight">
              {streak > 0 ? `${streak}-Day Streak!` : "Start Your Streak!"}
            </h2>
            <p className="font-mono text-xs text-on-primary/70 mt-0.5">
              {completedCount}/{todayTasks.length} tasks done today
            </p>
          </div>
        </div>
        <div className="relative w-12 h-12 flex items-center justify-center">
          <ProgressRing percent={completionPercent} />
          <div className="absolute flex flex-col items-center leading-none">
            <span className="font-mono text-[9px] font-bold text-on-primary">{completionPercent}%</span>
          </div>
        </div>
      </div>

      {/* Quote */}
      <div className="text-center opacity-70">
        <p className="font-title text-sm italic text-on-surface-variant">"{todayQuote}"</p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Today's Schedule */}
        <div className="md:col-span-8 bento-card rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none" />
          <div className="flex items-center justify-between mb-4 relative z-10">
            <h3 className="font-headline text-lg font-bold text-on-surface">Today's Schedule</h3>
            <span className="bg-surface-container-high px-3 py-1 rounded-full font-mono text-xs text-primary">
              {completedCount}/{todayTasks.length} Done
            </span>
          </div>
          <div className="space-y-3 relative z-10">
            {todayTasks.map((task) => {
              const isCompleted = task.status === "completed";
              return (
                <Link
                  key={task.id}
                  href={TASK_ROUTES[task.type] ?? "/"}
                  className={`flex items-center gap-3 p-3 bg-surface-container rounded-xl border transition-all duration-200 cursor-pointer group ${isCompleted
                      ? "border-secondary/30 bg-secondary/5"
                      : `border-outline-variant/30 ${TASK_COLORS[task.type]}`
                    }`}
                  onClick={() => {
                    if (!isCompleted) completeTask(task.id);
                  }}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${isCompleted ? "bg-secondary border-secondary" : "border-outline-variant"
                    }`}>
                    {isCompleted && (
                      <span className="material-symbols-outlined text-on-secondary" style={{ fontSize: "12px" }}>
                        check
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-title text-sm font-semibold leading-tight ${isCompleted ? "line-through text-on-surface-variant" : "text-on-surface"}`}>
                      {task.title}
                    </h4>
                    <p className="font-body text-xs text-on-surface-variant truncate">{task.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-tertiary">+{task.xp} XP</span>
                    <span className="material-symbols-outlined text-outline text-sm">
                      {TASK_ICONS[task.type]}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Column Widgets */}
        <div className="md:col-span-4 flex flex-col gap-4">
          {/* Continue Learning */}
          <Link
            href="/roadmap"
            className="bento-card rounded-2xl p-4 flex flex-col justify-between hover:bg-surface-container-high/30 transition-all duration-200 cursor-pointer min-h-[140px] relative overflow-hidden group"
          >
            <div className="absolute -bottom-4 -right-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[80px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                school
              </span>
            </div>
            <div>
              <span className="section-label">Up Next</span>
              <h3 className="font-title text-sm font-semibold text-on-surface mt-1">Continue Learning</h3>
              <p className="font-mono text-xs text-on-surface-variant mt-0.5">Lv.{level} • {xp} XP total</p>
            </div>
            <div className="tactile-button bg-primary text-on-primary font-title text-sm font-semibold rounded-xl py-2 px-4 mt-3 w-full text-center flex items-center justify-center gap-2 z-10">
              Continue
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </div>
          </Link>

          {/* Quick Quiz */}
          <Link
            href="/practice"
            className="bento-card rounded-2xl p-4 flex flex-col justify-between hover:bg-surface-container-high/30 transition-all duration-200 cursor-pointer min-h-[140px] relative overflow-hidden group"
          >
            <div className="absolute -bottom-4 -right-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-[80px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                timer
              </span>
            </div>
            <div>
              <span className="section-label text-secondary">Fast Track</span>
              <h3 className="font-title text-sm font-semibold text-on-surface mt-1">Quick 5-Min Quiz</h3>
              <p className="font-mono text-xs text-on-surface-variant mt-0.5">Test your speed</p>
            </div>
            <div className="tactile-button bg-surface-container-highest text-on-surface font-title text-sm font-semibold rounded-xl py-2 px-4 mt-3 w-full text-center border border-outline-variant/50 flex items-center justify-center gap-2 z-10">
              Start <span className="material-symbols-outlined text-sm">bolt</span>
            </div>
          </Link>

          {/* Activity Heatmap */}
          <div className="bento-card rounded-2xl p-4">
            <span className="section-label">Activity</span>
            <div className="flex flex-wrap gap-[3px] mt-2">
              {heatmapDays.map((day, i) => (
                <div
                  key={i}
                  className={`heatmap-cell ${getHeatColor(day.count)}`}
                  title={`${day.date}: ${day.count} tasks`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
