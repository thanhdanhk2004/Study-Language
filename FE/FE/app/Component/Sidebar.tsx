"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../Context/LanguageContext";
import { startPageLoading } from "./PageProgressBar";
import {
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  LayoutDashboard,
  Users,
  Settings,
  FolderOpen,
  Calendar,
  FileText,
  ChevronLeft,
  type LucideIcon,
} from "lucide-react";

type SidebarSubItem = {
  id: string;
  label: string;
  children?: string[];
};

type SidebarNavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  submenu: SidebarSubItem[] | null;
};

type SidebarProps = {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
};

export default function Sidebar({ collapsed, onCollapsedChange }: SidebarProps) {
  const router = useRouter();
  const [openSidebar, setOpenSidebar] = useState(false);
  const [openMenus, setOpenMenus] = useState<any>({
    users: false,
    sub1: false,
    sub2: false,
    account: false,
    projects: false,
  });

  const { t } = useLanguage();

  const toggleMenu = (key: string) => {
    setOpenMenus((prev: any) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const navItems: SidebarNavItem[] = [
    {
      id: "dashboard",
      label: t.sidebar.dashboard,
      icon: LayoutDashboard,
      submenu: null,
    },
    {
      id: "users",
      label: t.sidebar.users,
      icon: Users,
      submenu: [
        {
          id: "sub1",
          label: t.sidebar.usersSubmenu.management,
          children: [
            t.sidebar.usersSubmenu.allUsers,
            t.sidebar.usersSubmenu.activeUsers,
            t.sidebar.usersSubmenu.inactiveUsers,
          ],
        },
        {
          id: "sub2",
          label: t.sidebar.usersSubmenu.groups,
          children: [
            t.sidebar.usersSubmenu.viewGroups,
            t.sidebar.usersSubmenu.createGroup,
            t.sidebar.usersSubmenu.managePermissions,
          ],
        },
      ],
    },
    {
      id: "account",
      label: t.sidebar.account,
      icon: Settings,
      submenu: [
        { id: "account-link1", label: t.sidebar.accountSubmenu.profile },
        { id: "account-link2", label: t.sidebar.accountSubmenu.security },
        { id: "account-link3", label: t.sidebar.accountSubmenu.billing },
      ],
    },
    {
      id: "projects",
      label: t.sidebar.projects,
      icon: FolderOpen,
      submenu: [
        { id: "project-link1", label: t.sidebar.projectSubmenu.allProjects },
        { id: "project-link2", label: t.sidebar.projectSubmenu.activeProjects },
        { id: "project-link3", label: t.sidebar.projectSubmenu.archived },
      ],
    },
    {
      id: "calendar",
      label: t.sidebar.calendar,
      icon: Calendar,
      submenu: null,
    },
    {
      id: "docs",
      label: t.sidebar.docs,
      icon: FileText,
      submenu: null,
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
          <div className={`flex justify-between items-center px-4 py-6 ${collapsed ? "pb-[28px]" : ""} border-b border-indigo-200 bg-white/40 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70`}>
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
              const hasSubmenu = Boolean(item.submenu?.length);
              const isOpen = openMenus[item.id];

              return (
                <div key={item.id}>
                  {hasSubmenu ? (
                    <button
                      onClick={() => toggleMenu(item.id)}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-slate-800 transition-colors group"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Icon size={20} className="flex-shrink-0" />
                        {!collapsed && (
                          <span className="text-sm font-medium truncate">{item.label}</span>
                        )}
                      </div>
                      {!collapsed && (
                        <div
                          className={`transition-transform duration-200 flex-shrink-0 ${isOpen ? "rotate-180" : ""
                            }`}
                        >
                          <ChevronDown size={16} className="text-slate-400" />
                        </div>
                      )}
                    </button>
                  ) : (
                    <a
                      href="#"
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-slate-800 transition-colors group"
                    >
                      <Icon size={20} className="flex-shrink-0" />
                      {!collapsed && (
                        <span className="text-sm font-medium truncate">{item.label}</span>
                      )}
                    </a>
                  )}

                  {/* SUBMENU */}
                  {hasSubmenu && isOpen && !collapsed && (
                    <div className="ml-2 mt-1 space-y-1 border-l border-indigo-200 dark:border-slate-700 pl-3">
                      {item.submenu?.map((subitem) => {
                        const subIsOpen = openMenus[subitem.id];
                        const hasChildren = Boolean(subitem.children?.length);

                        return (
                          <div key={subitem.id}>
                            {hasChildren ? (
                              <button
                                onClick={() => toggleMenu(subitem.id)}
                                className="w-full flex items-center justify-between px-3 py-1.5 text-xs rounded hover:bg-indigo-100 dark:hover:bg-slate-800 transition-colors hover:text-gray-900 dark:hover:text-white"
                              >
                                <span className="truncate">{subitem.label}</span>
                                <ChevronDown
                                  size={14}
                                  className={`flex-shrink-0 transition-transform ${subIsOpen ? "rotate-180" : ""
                                    }`}
                                />
                              </button>
                            ) : (
                              <a
                                href="#"
                                className="block px-3 py-1.5 text-xs rounded hover:bg-indigo-100 dark:hover:bg-slate-800 transition-colors hover:text-gray-900 dark:hover:text-white"
                              >
                                {subitem.label}
                              </a>
                            )}

                            {/* NESTED CHILDREN */}
                            {hasChildren && subIsOpen && (
                              <div className="mt-1 space-y-1 ml-2">
                                {subitem.children?.map((child, idx) => (
                                  <a
                                    key={idx}
                                    href="#"
                                    className="block px-3 py-1 text-xs rounded hover:bg-indigo-100 dark:hover:bg-slate-800 transition-colors text-slate-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white"
                                  >
                                    {child}
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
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
    </>
  );
}
