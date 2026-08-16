"use client";

import { useUserStore } from "@/store/userStore";
import { calculateLevel } from "@/lib/gamification";

interface TopBarProps {
    title?: string;
    showBack?: boolean;
}

export function TopBar({ title, showBack }: TopBarProps) {
    const { xp, streak, name } = useUserStore();
    const { level } = calculateLevel(xp);

    return (
        <header className="w-full sticky top-0 z-40 bg-surface-container-low border-b border-outline-variant/50 backdrop-blur-sm">
            <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
                {/* Left: Avatar / Back */}
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/40 to-secondary/40 border border-primary/30 flex items-center justify-center">
                        <span className="material-symbols-outlined text-primary text-lg">
                            account_circle
                        </span>
                    </div>
                    <div className="hidden sm:block">
                        <p className="font-title text-sm text-on-surface leading-tight">{name}</p>
                        <p className="font-mono text-[10px] text-primary leading-tight">Lv.{level} · {xp} XP</p>
                    </div>
                </div>

                {/* Center: Logo */}
                <div className="absolute left-1/2 -translate-x-1/2 font-display text-xl font-extrabold text-gradient-primary">
                    PyPro
                </div>

                {/* Right: Streak + Notifications */}
                <div className="flex items-center gap-3">
                    {streak > 0 && (
                        <div className="flex items-center gap-1 bg-tertiary/10 border border-tertiary/20 rounded-full px-3 py-1">
                            <span className="text-sm">🔥</span>
                            <span className="font-mono text-xs text-tertiary font-semibold">{streak}</span>
                        </div>
                    )}
                    <button className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors active:scale-95">
                        <span className="material-symbols-outlined text-on-surface-variant text-xl">
                            notifications
                        </span>
                    </button>
                </div>
            </div>
        </header>
    );
}
