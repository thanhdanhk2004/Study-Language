"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function FlashcardSetWordsPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    useEffect(() => {
        if (params?.id) {
            router.replace(`/flashcard-sets/edit/${params.id}`);
        }
    }, [params?.id, router]);

    return null;
}

