"use client";

import { Eraser, Lightbulb } from "lucide-react";
import { useMemo, useState } from "react";
import { fillTemplate } from "../../../lib/listening/cloze";
import { gradeOrder, shuffleWords, splitWords, wordSeparator, type OrderGrade } from "../../../lib/writing/grade";
import type { WritingSentence } from "../../../lib/writing/service";
import { useLanguage } from "../../Context/LanguageContext";
import type { RoundReport } from "./SentenceSession";

type Chip = { id: number; word: string };

const CHIP_BASE =
    "rounded-lg border px-3 py-1.5 text-base transition-colors disabled:cursor-default";
const CHIP_IDLE =
    "border-gray-300 bg-white text-gray-900 hover:bg-indigo-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700";
const CHIP_RIGHT =
    "border-green-500 bg-green-50 text-green-800 dark:border-green-600 dark:bg-green-950 dark:text-green-200";
const CHIP_WRONG = "border-red-500 bg-red-50 text-red-800 dark:border-red-600 dark:bg-red-950 dark:text-red-200";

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

    const checked = grade !== null;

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
                            <button
                                key={chip.id}
                                type="button"
                                disabled={checked}
                                onClick={() => unplace(chip)}
                                className={`${CHIP_BASE} ${tone}`}
                            >
                                {chip.word}
                            </button>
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
