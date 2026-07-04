"use client";

import Image from "next/image";
import { Search, Coins, Moon, Sun, Globe, Bell } from "lucide-react";
import { useState, useEffect } from "react";

export default function Header() {
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;
        try {
            const stored = localStorage.getItem("theme");
            if (stored === "dark") {
                document.documentElement.classList.add("dark");
                document.body.classList.add("dark");
                setIsDarkMode(true);
            } else if (stored === "light") {
                document.documentElement.classList.remove("dark");
                document.body.classList.remove("dark");
                setIsDarkMode(false);
            } else {
                const prefersDark =
                    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
                if (prefersDark) {
                    document.documentElement.classList.add("dark");
                    document.body.classList.add("dark");
                    setIsDarkMode(true);
                }
            }
        } catch (e) {
            // ignore
        }
    }, []);

    const toggleTheme = () => {
        const next = !isDarkMode;
        setIsDarkMode(next);
        try {
            if (next) {
                document.documentElement.classList.add("dark");
                document.body.classList.add("dark");
                localStorage.setItem("theme", "dark");
            } else {
                document.documentElement.classList.remove("dark");
                document.body.classList.remove("dark");
                localStorage.setItem("theme", "light");
            }
        } catch (e) {
            // ignore
        }
    };

    return (
        <div className="fixed top-0 left-0 right-0 z-40 lg:ml-64 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 sm:px-6 py-4 flex items-center gap-4 transition-colors">
            {/* LEFT - SEARCH */}
            <div className="flex-1 max-w-md">
                <div className="relative">
                    <Search
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                    />
                    <input
                        type="text"
                        placeholder="Tìm kiếm phần mềm..."
                        className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full px-4 py-2.5 pl-11 text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                </div>
            </div>

            {/* RIGHT - ACTION GROUPS */}
            <div className="flex items-center gap-2 sm:gap-3 ml-auto">
                
                {/* Notification */}
                <button className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors" title="Notifications">
                    <Bell size={20} className="text-gray-600 dark:text-slate-400" />
                </button>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 hidden sm:block"></div>

                {/* Coin / Credits Group */}
                <div className="bg-amber-50 dark:bg-slate-800 px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-amber-100 dark:hover:bg-slate-700 transition-colors">
                    <Coins size={18} className="text-amber-600 dark:text-amber-500 flex-shrink-0" />
                    <span className="font-semibold text-gray-900 dark:text-white text-sm">0</span>
                </div>

                {/* Charge Button */}
                <button className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
                    Nạp
                </button>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 hidden sm:block"></div>

                {/* Settings Group */}
                <div className="flex items-center gap-1 sm:gap-2">
                    {/* Dark Mode Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title={isDarkMode ? "Light mode" : "Dark mode"}
                    >
                        {isDarkMode ? (
                            <Sun size={20} className="text-amber-500" />
                        ) : (
                            <Moon size={20} className="text-gray-600 dark:text-slate-400" />
                        )}
                    </button>

                    {/* Language Selector */}
                    <button className="hidden sm:flex items-center gap-2 px-2 sm:px-3 py-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors" title="Change language">
                        <Globe size={18} className="text-gray-600 dark:text-slate-400" />
                        <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-300">VN</span>
                    </button>
                </div>

                {/* Avatar */}
                <div className="ml-1 sm:ml-2 w-10 h-10 rounded-full overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all flex-shrink-0">
                    <Image
                        src="/avatar.png"
                        alt="avatar"
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>
        </div>
    );
}
