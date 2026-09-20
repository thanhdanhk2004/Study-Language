"use client";

import { Suspense } from "react";
import AddFlashcardWords from "../../../Component/AddFlashcardWords";

export default function NewFlashcardSetPage() {
    return (
        <Suspense fallback={null}>
            <AddFlashcardWords />
        </Suspense>
    );
}
