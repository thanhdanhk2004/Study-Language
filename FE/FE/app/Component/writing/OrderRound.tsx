"use client";

import { Check, Eraser, Lightbulb, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { fillTemplate } from "../../../lib/listening/cloze";
import { gradeOrder, shuffleWords, splitWords, wordSeparator, type OrderGrade } from "../../../lib/writing/grade";
import type { WritingSentence } from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";
import AddWordDialog from "../listening/AddWordDialog";
import type { RoundReport } from "./SentenceSession";

type Chip = { id: number; word: string };

const CHIP_BASE =
    "rounded-lg border px-3 py-1.5 text-base transition-colors disabled:cursor-default";
const CHIP_IDLE =
    "border-gray-300 bg-white text-gray-900 hover:bg-indigo-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700";
const CHIP_RIGHT =
    "border-green-500 bg-green-50 text-green-800 dark:border-green-600 dark:bg-green-950 dark:text-green-200";
const CHIP_WRONG = "border-red-500 bg-red-50 text-red-800 dark:border-red-600 dark:bg-red-950 dark:text-red-200";

/** The chip text without the punctuation around it ("coffee." -> "coffee"), as it goes on a flashcard. */
function cardWord(word: string): string {
    return word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
}

type AddButtonProps = {
    label: string;
    saved: boolean;
    onClick: () => void;
};

/** Small "+" on the corner of a word, same behaviour as in Listening. The parent must have the `group` class. */
function AddButton({ label, saved, onClick }: AddButtonProps) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onClick={onClick}
            className={`absolute -right-2 -top-2.5 z-10 flex h-[18px] w-[18px] items-center justify-center rounded-full border bg-white transition-opacity dark:bg-slate-900 ${
                saved
                    ? "border-emerald-400 text-emerald-600 opacity-100 dark:text-emerald-400"
                    : "border-gray-300 text-gray-500 opacity-0 hover:border-indigo-500 hover:bg-indigo-600 hover:text-white focus-visible:opacity-100 group-hover:opacity-100 dark:border-slate-600 dark:text-slate-400 [@media(hover:none)]:opacity-100"
            }`}
        >
            {saved ? <Check size={11} /> : <Plus size={11} />}
        </button>
    );
}

type OrderRoundProps = {
    sentence: WritingSentence;
    onChecked: (report: RoundReport) => void;
};

/** Word-ordering exercise: the words of the answer arrive shuffled and the learner rebuilds the sentence. */
export default function OrderRound({ sentence, onChecked }: OrderRoundProps) {
    const { t } = useLanguage();
    const text = t.writing;

    const initialBank = useMemo<Chip[]>(
        () => shuffleWords(splitWords(sentence.answers[0], sentence.language), sentence.id).map((word, id) => ({ id, word })),
        [sentence],
    );
    const [bank, setBank] = useState<Chip[]>(initialBank);
    const [placed, setPlaced] = useState<Chip[]>([]);
    const [grade, setGrade] = useState<OrderGrade | null>(null);
    const [hintShown, setHintShown] = useState(false);
    const [error, setError] = useState("");

    // Words can be added to a flashcard set only once the answer has been revealed.
    const [addTarget, setAddTarget] = useState<string | null>(null);
    const [savedWords, setSavedWords] = useState<Set<string>>(new Set());
    const [notice, setNotice] = useState("");

    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(""), 4000);
        return () => clearTimeout(timer);
    }, [notice]);

    const checked = grade !== null;

    function addButton(word: string) {
        const clean = cardWord(word);
        if (!clean) return null;
        return (
            <AddButton
                label={`${t.listening.addWordTitle}: ${clean}`}
                saved={savedWords.has(clean.toLowerCase())}
                onClick={() => setAddTarget(clean)}
            />
        );
    }

    function place(chip: Chip) {
        if (checked) return;
        setError("");
        setBank((current) => current.filter((item) => item.id !== chip.id));
        setPlaced((current) => [...current, chip]);
    }

    function unplace(chip: Chip) {
        if (checked) return;
        setError("");
        setPlaced((current) => current.filter((item) => item.id !== chip.id));
        setBank((current) => [...current, chip]);
    }

    function handleClear() {
        setError("");
        setPlaced([]);
        setBank(initialBank);
    }

    function handleCheck() {
        if (placed.length === 0) {
            setError(text.errOrderEmpty);
            return;
        }
        const result = gradeOrder(
            placed.map((chip) => chip.word),
            sentence.answers,
            sentence.language,
        );
        setGrade(result);
        onChecked({ status: result.correct ? "correct" : "wrong", answer: result.answer });
    }

    return (
        <div className="space-y-4">
            <div>
                <p className="text-sm text-gray-500 dark:text-slate-400">{text.orderInstruction}</p>
                <p className="mt-1 text-xl font-medium text-gray-900 dark:text-slate-100">{sentence.prompt}</p>
            </div>

            <div
                className="flex min-h-14 flex-wrap items-center gap-2 border-b border-gray-300 py-2 dark:border-slate-600"
                aria-label={text.orderAnswerArea}
            >
                {placed.length === 0 ? (
                    <span className="text-sm text-gray-400 dark:text-slate-500">{text.orderEmpty}</span>
                ) : (
                    placed.map((chip, position) => {
                        const tone = grade ? (grade.positionCorrect[position] ? CHIP_RIGHT : CHIP_WRONG) : CHIP_IDLE;
                        return (
                            <span key={chip.id} className="group relative inline-block">
                                <button
                                    type="button"
                                    disabled={checked}
                                    onClick={() => unplace(chip)}
                                    className={`${CHIP_BASE} ${tone}`}
                                >
                                    {chip.word}
                                </button>
                                {/* On a correct answer these chips are the answer itself. */}
                                {grade?.correct && addButton(chip.word)}
                            </span>
                        );
                    })
                )}
            </div>

            <div className="flex flex-wrap gap-2" aria-label={text.orderWordBank}>
                {bank.map((chip) => (
                    <button
                        key={chip.id}
                        type="button"
                        disabled={checked}
                        onClick={() => place(chip)}
                        className={`${CHIP_BASE} ${CHIP_IDLE}`}
                    >
                        {chip.word}
                    </button>
                ))}
            </div>

            <div className="min-h-6 text-sm" aria-live="polite">
                {error && <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>}
                {hintShown && !checked && (
                    <p className="text-gray-600 dark:text-slate-300">
                        {fillTemplate(text.hintText, { words: splitWords(sentence.answers[0], sentence.language)
                            .slice(0, 2)
                            .join(wordSeparator(sentence.language)) })}
                    </p>
                )}
                {grade &&
                    (grade.correct ? (
                        <p className="text-green-700 dark:text-green-400">{text.correct}</p>
                    ) : (
                        <p className="text-gray-700 dark:text-slate-300">{fillTemplate(text.wrongOrder, { answer: grade.answer })}</p>
                    ))}
            </div>

            {/* Wrong answer: the chips above are the learner's attempt, so offer the words of the right sentence. */}
            {grade && !grade.correct && (
                <div className="flex flex-wrap gap-2">
                    {splitWords(grade.answer, sentence.language).map((word, position) => (
                        <span key={position} className="group relative inline-block">
                            <span className={`inline-block ${CHIP_BASE} ${CHIP_RIGHT}`}>{word}</span>
                            {addButton(word)}
                        </span>
                    ))}
                </div>
            )}

            {grade && <p className="text-xs text-gray-500 dark:text-slate-400">{text.orderAddHint}</p>}

            {notice && (
                <div
                    role="status"
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                >
                    {notice}
                </div>
            )}

            {addTarget && grade && (
                <AddWordDialog
                    word={addTarget}
                    example={grade.answer}
                    languageCode={sentence.language}
                    onClose={() => setAddTarget(null)}
                    onAdded={(addedSets) => {
                        setSavedWords((current) => new Set(current).add(addTarget.toLowerCase()));
                        setNotice(fillTemplate(t.listening.addWordSaved, { word: addTarget, sets: addedSets.join(", ") }));
                        setAddTarget(null);
                    }}
                />
            )}

            {!checked && (
                <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => setHintShown(true)}
                            disabled={hintShown}
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <Lightbulb size={16} /> {text.hintButton}
                        </button>
                        <button
                            type="button"
                            onClick={handleClear}
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm text-gray-700 hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            <Eraser size={16} /> {text.clearButton}
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={handleCheck}
                        className="inline-flex min-h-11 items-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                        {text.checkButton}
                    </button>
                </div>
            )}
        </div>
    );
}
