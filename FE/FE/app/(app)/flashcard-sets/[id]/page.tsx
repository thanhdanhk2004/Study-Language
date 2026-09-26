"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { authApis, endpoints } from "../../../../lib/api";

type FlashcardSetApiResponse = {
    value?: {
        flashcardSetStatus?: string;
    };
};

export default function FlashcardSetWordsPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    useEffect(() => {
        if (!params?.id) {
            return;
        }

        let isCancelled = false;

        async function resolveDestination() {
            try {
                const response = await authApis().get<FlashcardSetApiResponse>(endpoints.getFlashcardSet(params.id));
                const status = response.data?.value?.flashcardSetStatus;
                if (isCancelled) {
                    return;
                }
                if (status?.toLowerCase() === "draft") {
                    router.replace(`/flashcard-sets/edit/${params.id}`);
                } else {
                    router.replace(`/flashcard-set/${params.id}`);
                }
            } catch {
                if (!isCancelled) {
                    router.replace(`/flashcard-sets/edit/${params.id}`);
                }
            }
        }

        resolveDestination();
        return () => {
            isCancelled = true;
        };
    }, [params?.id, router]);

    return null;
}

