"use client";

import Image from "next/image";
import { Search, Coins, Moon, Sun, Globe, Bell } from "lucide-react";
import { useState, useEffect } from "react";
import { useLanguage } from "../Context/LanguageContext";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";

export default function Header() {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [authModal, setAuthModal] = useState<"login" | "register" | null>(null);
    const { t, toggleLanguage } = useLanguage();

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

    useEffect(() => {
        if (authModal) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [authModal]);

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
        <div className="fixed top-0 left-0 right-0 z-40 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-4 sm:px-6 py-4 flex items-center gap-4 transition-colors">
            {/* LEFT - SEARCH */}
            <div className="flex-1 max-w-md m-auto">
                <div className="relative left-[30px]">
                    <Search
                        size={18}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500"
                    />
                    <input
                        type="text"
                        placeholder={t.header.searchPlaceholder}
                        className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full px-4 py-2.5 pl-11 text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                </div>
            </div>

            {/* RIGHT - ACTION GROUPS */}
            <div className="flex items-center gap-2 sm:gap-3 ml-auto">

                {/* Notification */}
                <button className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors" title={t.header.notificationsTitle}>
                    <Bell size={20} className="text-gray-600 dark:text-slate-400" />
                </button>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 hidden sm:block"></div>



                {/* Settings Group */}
                <div className="flex items-center gap-1 sm:gap-2">
                    {/* Dark Mode Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title={isDarkMode ? t.header.lightModeTitle : t.header.darkModeTitle}
                    >
                        {isDarkMode ? (
                            <Sun size={20} className="text-amber-500" />
                        ) : (
                            <Moon size={20} className="text-gray-600 dark:text-slate-400" />
                        )}
                    </button>

                    {/* Language Selector */}
                    <button
                        onClick={toggleLanguage}
                        className="hidden sm:flex items-center gap-2 px-2 sm:px-3 py-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                        title={t.header.languageTitle}
                    >
                        <Globe size={18} className="text-gray-600 dark:text-slate-400" />
                        <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-slate-300">{t.header.languageLabel}</span>
                    </button>
                </div>

                {/* Auth Buttons */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setAuthModal("login")}
                        className="rounded-lg border border-gray-300 dark:border-slate-600 px-3 py-2 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        Log in
                    </button>
                    <button
                        type="button"
                        onClick={() => setAuthModal("register")}
                        className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-600 transition-colors"
                    >
                        Register
                    </button>
                </div>

                {/* Avatar */}
                <div className="ml-1 sm:ml-2 w-10 h-10 rounded-full overflow-hidden cursor-pointer hover:ring-2 hover:ring-blue-500 transition-all flex-shrink-0">
                    <Image
                        src="/avatar.png"
                        alt={t.header.avatarAlt}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                    />
                </div>
            </div>

            <LoginModal
                isOpen={authModal === "login"}
                onClose={() => setAuthModal(null)}
                onSwitchToRegister={() => setAuthModal("register")}
            />

            <RegisterModal
                isOpen={authModal === "register"}
                onClose={() => setAuthModal(null)}
                onSwitchToLogin={() => setAuthModal("login")}
            />
        </div>
    );
}
