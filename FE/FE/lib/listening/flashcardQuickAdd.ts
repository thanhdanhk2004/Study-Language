import { authApis, endpoints } from "../api";

export type FlashcardSetOption = { id: number; name: string; cardsCount: number };
export type FlashcardLanguage = { id: number; name: string };

// The BE wraps every reply in ResultBase<T> and answers HTTP 200 even on failure, so isSuccess must be checked.
type ApiResult<T> = { isSuccess?: boolean; value?: T; error?: { message?: string } };

function unwrap<T>(data: ApiResult<T> | undefined, fallback: string): T {
    if (!data || data.isSuccess === false) throw new Error(data?.error?.message || fallback);
    return data.value as T;
}

type SetsValue = {
    flashcardSets?: Array<{
        flashcardSetId?: number;
        id?: number;
        flashcardSetName?: string;
        cardsCount?: number;
        totalCards?: number;
        wordCount?: number;
    }>;
};

/** Length limits. setName matches the DB (MaxLength 100); the others are FE limits (the DB has none). */
export const CARD_LIMITS = { word: 100, meaning: 500, example: 1000, setName: 100 } as const;

export type CardField = "word" | "meaning" | "example" | "sets" | "newSetName" | "newSetLanguage";
export type CardValidationError =
    | { code: "required" }
    | { code: "tooLong"; max: number }
    | { code: "noLetters" }
    | { code: "nameTaken" };
export type CardValidationErrors = Partial<Record<CardField, CardValidationError>>;

const HAS_LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;

export type AddWordInput = {
    word: string;
    meaning: string;
    example: string;
    sets: FlashcardSetOption[];
    newSet?: { name: string; languageId: number };
};

/** Checks everything before any API call. Returns {} when the input is valid. */
export function validateAddWordInput(
    input: AddWordInput,
    existingSets: FlashcardSetOption[],
    languageIds: number[],
): CardValidationErrors {
    const errors: CardValidationErrors = {};
    const word = input.word.trim();
    const meaning = input.meaning.trim();
    const example = input.example.trim();

    if (!word) errors.word = { code: "required" };
    else if (word.length > CARD_LIMITS.word) errors.word = { code: "tooLong", max: CARD_LIMITS.word };
    else if (!HAS_LETTER_OR_NUMBER.test(word)) errors.word = { code: "noLetters" };

    if (!meaning) errors.meaning = { code: "required" };
    else if (meaning.length > CARD_LIMITS.meaning) errors.meaning = { code: "tooLong", max: CARD_LIMITS.meaning };

    if (example.length > CARD_LIMITS.example) errors.example = { code: "tooLong", max: CARD_LIMITS.example };

    if (input.sets.length === 0 && !input.newSet) errors.sets = { code: "required" };

    if (input.newSet) {
        const name = input.newSet.name.trim();
        if (!name) errors.newSetName = { code: "required" };
        else if (name.length > CARD_LIMITS.setName) errors.newSetName = { code: "tooLong", max: CARD_LIMITS.setName };
        else if (existingSets.some((set) => set.name.trim().toLowerCase() === name.toLowerCase()))
            errors.newSetName = { code: "nameTaken" };

        if (!languageIds.includes(input.newSet.languageId)) errors.newSetLanguage = { code: "required" };
    }
    return errors;
}

export async function fetchFlashcardSets(signal?: AbortSignal): Promise<FlashcardSetOption[]> {
    const response = await authApis().get<ApiResult<SetsValue>>(endpoints.getFlashcardSets, {
        // The BE reads `pageSize` (default 10); `pageNumber` would be ignored.
        params: { page: 1, pageSize: 100 },
        signal,
    });
    const value = unwrap(response.data, "Could not load flashcard sets.");
    return (value?.flashcardSets ?? []).flatMap((set) => {
        const id = set.flashcardSetId ?? set.id;
        if (!id) return [];
        return [{ id, name: set.flashcardSetName ?? "", cardsCount: set.cardsCount ?? set.totalCards ?? set.wordCount ?? 0 }];
    });
}

export async function fetchFlashcardLanguages(signal?: AbortSignal): Promise<FlashcardLanguage[]> {
    // This endpoint returns a plain array, not a ResultBase.
    const response = await authApis().get<Array<{ languageID: number; name: string }>>(endpoints.getLanguages, { signal });
    return (response.data ?? []).map((item) => ({ id: item.languageID, name: item.name }));
}

async function createSet(name: string, languageId: number): Promise<number> {
    const response = await authApis().post<ApiResult<number>>(endpoints.createFlashcardSet, {
        name,
        description: "",
        language: String(languageId),
    });
    const id = unwrap(response.data, "Could not create the flashcard set.");
    if (!id) throw new Error("Could not create the flashcard set.");
    // A new set stays a draft until published (same as AddFlashcardWords), so publish it for the card to show up.
    await authApis().patch(endpoints.updateFlashcardSet(id), { Status: "published" });
    return id;
}

async function hasWord(setId: number, word: string): Promise<boolean> {
    const response = await authApis().get<ApiResult<Array<{ vobcabulary?: string }>>>(endpoints.getListFlashcard(setId));
    const cards = unwrap(response.data, "Could not read the flashcard set.") ?? [];
    const target = word.trim().toLowerCase();
    return cards.some((card) => (card.vobcabulary ?? "").trim().toLowerCase() === target);
}

/** POST /flashcard: adds one card to an existing set. Returns the new card id. */
export async function createFlashcard(
    setId: number,
    card: { word: string; meaning: string; example: string },
): Promise<number> {
    const response = await authApis().post<ApiResult<number>>(endpoints.createFlashcard, {
        flashcardSetId: setId,
        vobcabulary: card.word,
        meaning: card.meaning,
        example: card.example,
        image: "",
    });
    const id = unwrap(response.data, "Could not add the flashcard.");
    if (!id) throw new Error("Could not add the flashcard.");
    return id;
}

/** Adds the word to every target set; a set that already has the word is skipped and reported back. */
export async function addWordToSets(input: AddWordInput): Promise<{ added: string[]; skipped: string[] }> {
    const card = { word: input.word.trim(), meaning: input.meaning.trim(), example: input.example.trim() };
    // Guard for callers that skipped validation (the dialog validates with the full lists first).
    const languageIds = input.newSet ? [input.newSet.languageId] : [];
    if (Object.keys(validateAddWordInput(input, input.sets, languageIds)).length > 0) {
        throw new Error("Invalid flashcard data.");
    }

    // De-duplicate selected sets by id.
    const targets = input.sets.filter((set, index, all) => all.findIndex((other) => other.id === set.id) === index);
    if (input.newSet) {
        const name = input.newSet.name.trim();
        const id = await createSet(name, input.newSet.languageId);
        targets.push({ id, name, cardsCount: 0 });
    }

    const added: string[] = [];
    const skipped: string[] = [];
    for (const set of targets) {
        if (await hasWord(set.id, card.word)) {
            skipped.push(set.name);
            continue;
        }
        await createFlashcard(set.id, card);
        added.push(set.name);
    }
    return { added, skipped };
}
