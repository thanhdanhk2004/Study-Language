"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLanguage } from "../Context/LanguageContext";
import { startPageLoading } from "./PageProgressBar";
import WritingLanguageModal from "./writing/WritingLanguageModal";
import {
  Menu,
  X,
  ChevronRight,
  LayoutDashboard,
  Layers3,
  Headphones,
  ClipboardCheck,
  Mic2,
  PenLine,
  ChevronLeft,
  type LucideIcon,
} from "lucide-react";

type SidebarNavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
};

type SidebarProps = {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
};

export default function Sidebar({ collapsed, onCollapsedChange }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [openSidebar, setOpenSidebar] = useState(false);
  const [openWritingPicker, setOpenWritingPicker] = useState(false);

  const { t } = useLanguage();

  const navItems: SidebarNavItem[] = [
    {
      id: "dashboard",
      label: t.sidebar.dashboard,
      icon: LayoutDashboard,
      href: "/",
    },
    {
      id: "flashcard",
      label: t.sidebar.flashcard,
      icon: Layers3,
      href: "/",
    },
    {
      id: "listening",
      label: t.sidebar.listening,
      icon: Headphones,
      href: "/listening",
    },
    {
      id: "test",
      label: t.sidebar.test,
      icon: ClipboardCheck,
      href: "/test",
    },
    {
      id: "speaking",
      label: t.sidebar.speaking,
      icon: Mic2,
      href: "/speaking",
    },
    {
      id: "writing",
      label: t.sidebar.writing,
      icon: PenLine,
      href: "/writing",
    },
  ];

  return (
    <>
      {/* MOBILE BUTTON */}
      <div className="lg:hidden fixed top-4 left-4 z-40">
        <button
          onClick={() => setOpenSidebar(true)}
          className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-lg"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* SIDEBAR */}
      <div
        className={`
          fixed top-0 left-0 h-screen z-50 bg-gradient-to-b from-indigo-50 to-blue-50 text-gray-900 transition-all duration-300 border-r border-indigo-200 dark:from-slate-900 dark:to-slate-950 dark:text-slate-100 dark:border-slate-800
          ${collapsed ? "w-20" : "w-64"}
          ${openSidebar ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        <div className="flex flex-col h-full">
          {/* HEADER */}
          {/* Same fixed height as the top Header (72px) so the two bottom borders line up. */}
          <div className={`flex h-[72px] shrink-0 items-center px-4 ${collapsed ? "justify-center" : "justify-between"} border-b border-indigo-200 bg-white/40 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70`}>
            {!collapsed && (
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => {
                  startPageLoading();
                  router.push("/");
                }}
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-blue-600 flex items-center justify-center font-bold text-white shadow-md">
                  D
                </div>
                <span className="font-bold text-lg text-gray-900 dark:text-slate-100">{t.sidebar.toolBrand}</span>
              </div>
            )}

            <div className="flex gap-2">
              {/* CLOSE MOBILE */}
              <button
                className="lg:hidden p-1 hover:bg-indigo-100 dark:hover:bg-slate-800 rounded transition-colors text-gray-700 dark:text-slate-300"
                onClick={() => setOpenSidebar(false)}
              >
                <X size={20} />
              </button>
              {/* COLLAPSE DESKTOP */}
              <button
                onClick={() => onCollapsedChange(!collapsed)}
                className="hidden lg:flex p-1 hover:bg-indigo-100 dark:hover:bg-slate-800 rounded transition-colors text-gray-700 dark:text-slate-300"
                title={collapsed ? t.sidebar.expand : t.sidebar.collapse}
              >
                {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
              </button>
            </div>
          </div>

          {/* MENU */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.id}>
                  <a
                    href={item.href}
                    onClick={(event) => {
                      setOpenSidebar(false);
                      if (item.id === "writing") {
                        // Pick the practice language first; the popup navigates on "Start".
                        event.preventDefault();
                        setOpenWritingPicker(true);
                        return;
                      }
                      startPageLoading();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-slate-800 transition-colors group"
                  >
                    <Icon size={20} className="flex-shrink-0" />
                    {!collapsed && (
                      <span className="text-sm font-medium truncate">{item.label}</span>
                    )}
                  </a>
                </div>
              );
            })}
          </nav>


        </div>
      </div>

      {/* OVERLAY MOBILE */}
      {openSidebar && (
        <div
          onClick={() => setOpenSidebar(false)}
          className="fixed inset-0 bg-black/50 lg:hidden z-40 transition-opacity"
        />
      )}

      <WritingLanguageModal
        isOpen={openWritingPicker}
        onClose={() => setOpenWritingPicker(false)}
        onStart={() => {
          setOpenWritingPicker(false);
          // Tell a /writing page that is already open to pick up the new language.
          window.dispatchEvent(new Event("writing-language-change"));
          if (pathname === "/writing") return;
          startPageLoading();
          router.push("/writing");
        }}
      />
    </>
  );
}
