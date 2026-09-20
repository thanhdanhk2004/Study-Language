"use client";

import { Loader2 } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const NAV_START_EVENT = "nav-progress-start";
const NAV_STOP_EVENT = "nav-progress-stop";

// call this right before router.push/replace, or before an async action, to show the loading overlay
export function startPageLoading() {
    window.dispatchEvent(new Event(NAV_START_EVENT));
}

// call this once an async action (e.g. an API call) finishes to hide a manually started overlay
export function stopPageLoading() {
    window.dispatchEvent(new Event(NAV_STOP_EVENT));
}

function PageLoadingOverlay() {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [visible, setVisible] = useState(false);
    const [fadingOut, setFadingOut] = useState(false);

    useEffect(() => {
        function start() {
            setFadingOut(false);
            setVisible(true);
        }

        function stop() {
            setVisible(false);
            setFadingOut(false);
        }

        window.addEventListener(NAV_START_EVENT, start);
        window.addEventListener(NAV_STOP_EVENT, stop);
        // browser back/forward navigation
        window.addEventListener("popstate", start);
        return () => {
            window.removeEventListener(NAV_START_EVENT, start);
            window.removeEventListener(NAV_STOP_EVENT, stop);
            window.removeEventListener("popstate", start);
        };
    }, []);

    // pathname/searchParams change means the new route has rendered -> fade the overlay out
    useEffect(() => {
        if (!visible) {
            return;
        }

        setFadingOut(true);
        const hideTimer = setTimeout(() => {
            setVisible(false);
            setFadingOut(false);
        }, 250);

        return () => clearTimeout(hideTimer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname, searchParams]);

    if (!visible) {
        return null;
    }

    return (
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-white/70 backdrop-blur-sm transition-opacity duration-250 dark:bg-slate-950/70 ${fadingOut ? "opacity-0" : "opacity-100"
                }`}
        >
            <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
        </div>
    );
}

export default function PageProgressBar() {
    return (
        <Suspense fallback={null}>
            <PageLoadingOverlay />
        </Suspense>
    );
}
