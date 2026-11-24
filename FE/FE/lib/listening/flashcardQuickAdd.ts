import { authApis, endpoints } from "../api";

export type FlashcardSetOption = { id: number; name: string; cardsCount: number };
export type FlashcardLanguage = { id: number; name: string };

type SetsResponse = {
    value?: {
        flashcardSets?: Array<{
            flashcardSetId?: number;
            id?: number;
            flashcardSetName?: string;
            cardsCount?: number;
            totalCards?: number;
            wordCount?: number;
        }>;
    };
};

export async function fetchFlashcardSets(signal?: AbortSignal): Promise<FlashcardSetOption[]> {
    const response = await authApis().get<SetsResponse>(endpoints.getFlashcardSets, {
        params: { page: 1, pageNumber: 100 },
        signal,
    });
    return (response.data?.value?.flashcardSets ?? []).flatMap((set) => {
        const id = set.flashcardSetId ?? set.id;
        if (!id) return [];
        return [{ id, name: set.flashcardSetName ?? "", cardsCount: set.cardsCount ?? set.totalCards ?? set.wordCount ?? 0 }];
    });
}

export async function fetchFlashcardLanguages(signal?: AbortSignal): Promise<FlashcardLanguage[]> {
    const response = await authApis().get<Array<{ languageID: number; name: string }>>(endpoints.getLanguages, { signal });
    return response.data.map((item) => ({ id: item.languageID, name: item.name }));
}

async function createSet(name: string, languageId: number): Promise<number> {
    const response = await authApis().post<{ value?: number }>(endpoints.createFlashcardSet, {
        name,
        description: "",
        language: String(languageId),
    });
    const id = response.data?.value;
    if (!id) throw new Error("Could not create the flashcard set.");
    // A new set stays a draft until published (same as AddFlashcardWords), so publish it for the card to show up.
    await authApis().patch(endpoints.updateFlashcardSet(id), { Status: "published" });
    return id;
}

async function hasWord(setId: number, word: string): Promise<boolean> {
    const response = await authApis().get<{ value?: Array<{ vobcabulary?: string }> }>(endpoints.getListFlashcard(setId));
    const target = word.trim().toLowerCase();
    return (response.data?.value ?? []).some((card) => (card.vobcabulary ?? "").trim().toLowerCase() === target);
}

export type AddWordInput = {
    word: string;
    meaning: string;
    example: string;
    sets: FlashcardSetOption[];
    newSet?: { name: string; languageId: number };
};

/** Adds the word to every target set; a set that already has the word is skipped and reported back. */
export async function addWordToSets(input: AddWordInput): Promise<{ added: string[]; skipped: string[] }> {
    const targets = [...input.sets];
    if (input.newSet) {
        const id = await createSet(input.newSet.name, input.newSet.languageId);
        targets.push({ id, name: input.newSet.name, cardsCount: 0 });
    }

    const added: string[] = [];
    const skipped: string[] = [];
    for (const set of targets) {
        if (await hasWord(set.id, input.word)) {
            skipped.push(set.name);
            continue;
        }
        await authApis().post(endpoints.createFlashcard, {
            flashcardSetId: set.id,
            vobcabulary: input.word,
            meaning: input.meaning,
            example: input.example,
            image: "",
        });
        added.push(set.name);
    }
    return { added, skipped };
}
