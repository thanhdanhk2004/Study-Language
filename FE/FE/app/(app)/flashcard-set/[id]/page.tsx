"use client";

import { Suspense } from "react";
import FlashcardStudy from "../../../Component/FlashcardStudy";

export default function FlashcardStudyPage() {
    return (
        <Suspense fallback={null}>
            <FlashcardStudy />
        </Suspense>
    );
}
