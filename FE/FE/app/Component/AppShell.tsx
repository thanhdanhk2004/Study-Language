"use client";

import { useState, type ReactNode } from "react";
import Footer from "./Footer";
import Sidebar from "./Sidebar";

type AppShellProps = {
    children: ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
    const [collapsed, setCollapsed] = useState(false);
    const contentOffset = collapsed ? "lg:ml-20" : "lg:ml-64";

    return (
        <div className="flex flex-1 pt-[72px]">
            <Sidebar collapsed={collapsed} onCollapsedChange={setCollapsed} />
            <div className={`min-w-0 flex flex-1 flex-col transition-[margin] duration-300 ${contentOffset}`}>
                <main className="min-w-0 flex-1">{children}</main>
                <Footer />
            </div>
        </div>
    );
}