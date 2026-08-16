"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
    { href: "/", label: "Home", icon: "home", fillIcon: true },
    { href: "/roadmap", label: "Roadmap", icon: "alt_route" },
    { href: "/practice", label: "Practice", icon: "terminal" },
    { href: "/revision", label: "Revision", icon: "history_edu" },
    { href: "/analytics", label: "Analytics", icon: "bar_chart" },
];

export function BottomNav() {
    const pathname = usePathname();

    return (
        <>
            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 safe-bottom h-[68px] bg-surface-container-high border-t border-white/5 rounded-t-2xl shadow-2xl">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center justify-center transition-all duration-200 active:scale-90 min-w-[52px] min-h-[44px] ${isActive
                                    ? "text-on-primary-container"
                                    : "text-on-surface-variant hover:text-primary"
                                }`}
                        >
                            <span
                                className={`transition-all duration-200 mb-0.5 ${isActive
                                        ? "bg-primary-container rounded-full px-3 py-1 text-sm scale-110"
                                        : "text-xl"
                                    }`}
                                style={
                                    isActive && item.fillIcon
                                        ? { fontVariationSettings: "'FILL' 1" }
                                        : {}
                                }
                            >
                                <span className="material-symbols-outlined" style={{ fontSize: isActive ? '20px' : '22px' }}>
                                    {item.icon}
                                </span>
                            </span>
                            <span className="font-mono text-[10px] leading-none">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Desktop Floating Nav */}
            <div className="hidden md:flex fixed bottom-8 left-1/2 -translate-x-1/2 bg-surface-container-high/90 backdrop-blur-xl rounded-full px-8 py-3 shadow-2xl border border-white/10 z-50 gap-8 items-center">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-2 transition-colors duration-200 ${isActive ? "text-primary" : "text-on-surface-variant hover:text-primary"
                                }`}
                        >
                            <span
                                className="material-symbols-outlined text-lg"
                                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
                            >
                                {item.icon}
                            </span>
                            <span className="font-title text-sm font-semibold">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </>
    );
}
