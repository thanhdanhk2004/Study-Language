"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Header from "./Header";
import Sidebar from "./Sidebar";

type AppShellProps = {
    children: ReactNode;
};

const AUTO_COLLAPSE_ROUTES = ["/flashcard-sets/new", "/flashcard-sets/edit", "/flashcard-set/"];

export default function AppShell({ children }: AppShellProps) {
    const [collapsed, setCollapsed] = useState(false);
    const pathname = usePathname();
    const previousPathname = useRef(pathname);

    useEffect(() => {
        const isAutoCollapseRoute = AUTO_COLLAPSE_ROUTES.some((route) => pathname?.startsWith(route));
        if (isAutoCollapseRoute && previousPathname.current !== pathname) {
            setCollapsed(true);
        }
        previousPathname.current = pathname;
    }, [pathname]);

    const contentOffset = collapsed ? "lg:ml-20" : "lg:ml-64";

    return (
        <>
            <Header sidebarCollapsed={collapsed} />
            <div className="flex flex-1 pt-[72px]">
                <Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed} />
                <div className={`min-w-0 flex flex-1 flex-col transition-[margin] duration-300 ${contentOffset}`}>
                    <main className="min-w-0 flex-1">{children}</main>
                    <Footer />
                </div>
            </div>
        </>
    );
}