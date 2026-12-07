"use client";

import Image from "next/image";
import { Search, Moon, Sun, Globe, Bell, ChevronDown, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { useLanguage } from "../Context/LanguageContext";
import { useAuth } from "../Context/AuthContext";
import { authApis, endpoints } from "../../lib/api";
import { startPageLoading } from "./PageProgressBar";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";

type ProfileApiResponse = {
    isSuccess: boolean;
    value?: {
        fullName?: string;
        email?: string;
        avatar?: string;
    };
};

function isValidImageSrc(src: string): boolean {
    return /^https?:\/\//i.test(src) || src.startsWith("/");
}

type HeaderProps = {
    /** Mirrors the desktop sidebar width so the header starts beside it instead of underneath it. */
    sidebarCollapsed?: boolean;
};

export default function Header({ sidebarCollapsed = false }: HeaderProps) {
    const router = useRouter();
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [authModal, setAuthModal] = useState<"login" | "register" | null>(null);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const userMenuRef = useRef<HTMLDivElement | null>(null);
    // The avatar URL whose image failed to load; we show an icon instead of a broken image.
    const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
    const { t, toggleLanguage } = useLanguage();
    const { isLogin, isAuthReady, logout, avatarUrl, setAvatarUrl } = useAuth();

    useEffect(() => {
        if (isAuthReady && !isLogin && authModal === null) {
            setAuthModal("login");
        }
    }, [isAuthReady, isLogin, authModal]);

    useEffect(() => {
        if (!isLogin) {
            setAvatarUrl("/avatar.png");
            return;
        }

        async function fetchAvatar() {
            try {
                const api = authApis();
                const response = await api.get<ProfileApiResponse>(endpoints.getProfile);
                const avatar = response.data?.value?.avatar;

                if (avatar && isValidImageSrc(avatar)) {
                    setAvatarUrl(avatar);
                }
            } catch (e) {
                // ignore, keep default avatar
            }
        }

        fetchAvatar();
    }, [isLogin]);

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

    useEffect(() => {
        if (!isUserMenuOpen) {
            return;
        }

        const handleClickOutside = (event: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setIsUserMenuOpen(false);
            }
        };

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsUserMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEsc);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [isUserMenuOpen]);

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

    const handleLogout = async () => {
        setIsUserMenuOpen(false);
        try {
            const api = authApis();
            await api.post(endpoints.logout);
        } catch (e) {
            // ignore, still clear local session below
        }
        logout();
        startPageLoading();
        router.push("/");
    };

    const handleProfileClick = () => {
        setIsUserMenuOpen(false);
        startPageLoading();
        router.push("/user/profile");
    };

    return (
        <div className={`fixed top-0 left-0 right-0 ${sidebarCollapsed ? "lg:left-20" : "lg:left-64"} z-40 h-[72px] bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 pl-[68px] pr-3 sm:pr-6 lg:pl-6 flex items-center gap-2 sm:gap-4 transition-[left,colors] duration-300`}>
            {isLogin ? (
                <>
                    {/* LEFT - SEARCH */}
                    <div className="min-w-0 flex-1 max-w-md lg:mx-auto">
                        <div className="relative">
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
                    <div className="flex shrink-0 items-center gap-1 sm:gap-3 ml-auto">

                        {/* Notification */}
                        <button type="button" className="p-2 sm:p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors" title={t.header.notificationsTitle} aria-label={t.header.notificationsTitle}>
                            <Bell size={20} className="text-gray-600 dark:text-slate-400" />
                        </button>

                        {/* Divider */}
                        <div className="h-6 w-px bg-gray-200 dark:bg-slate-700 hidden sm:block"></div>



                        {/* Settings Group */}
                        <div className="flex items-center gap-0.5 sm:gap-2">
                            {/* Dark Mode Toggle */}
                            <button
                                onClick={toggleTheme}
                                className="p-2 sm:p-2.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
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
                                className="flex items-center gap-2 p-2 sm:px-3 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                                title={t.header.languageTitle}
                            >
                                <Globe size={18} className="text-gray-600 dark:text-slate-400" />
                                <span className="hidden sm:inline text-sm font-medium text-gray-700 dark:text-slate-300">{t.header.languageLabel}</span>
                            </button>
                        </div>

                        <div className="relative sm:ml-2" ref={userMenuRef}>
                            <button
                                type="button"
                                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                                className="flex items-center gap-1 rounded-xl  bg-white px-1 py-1 transition-colors dark:border-slate-700 dark:bg-slate-900"
                            >
                                <div className="flex w-9 h-9 sm:w-10 sm:h-10 items-center justify-center rounded-full overflow-hidden cursor-pointer bg-gray-100 hover:ring-2 hover:ring-blue-500 transition-all flex-shrink-0 dark:bg-slate-800">
                                    {failedAvatar === avatarUrl ? (
                                        <UserRound size={20} aria-hidden="true" className="text-gray-500 dark:text-slate-400" />
                                    ) : (
                                        <Image
                                            src={avatarUrl}
                                            alt={t.header.avatarAlt}
                                            width={40}
                                            height={40}
                                            onError={() => setFailedAvatar(avatarUrl)}
                                            className="w-full h-full object-cover"
                                        />
                                    )}
                                </div>
                                <ChevronDown size={16} className="hidden sm:block text-gray-500 dark:text-slate-400" />
                            </button>

                            {isUserMenuOpen ? (
                                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                                    <button
                                        type="button"
                                        onClick={handleProfileClick}
                                        className="w-full px-4 py-2.5 text-left text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:text-slate-200 dark:hover:bg-slate-800"
                                    >
                                        {t.header.myProfile}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                                    >
                                        {t.header.logOut}
                                    </button>
                                </div>
                            ) : null}
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex items-center gap-2 ml-auto">
                    <button
                        type="button"
                        onClick={() => setAuthModal("login")}
                        className="rounded-lg border border-gray-300 dark:border-slate-600 px-3 py-2 text-sm font-medium text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        {t.header.login}
                    </button>
                    <button
                        type="button"
                        onClick={() => setAuthModal("register")}
                        className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-600 transition-colors"
                    >
                        {t.header.register}
                    </button>
                </div>
            )}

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
