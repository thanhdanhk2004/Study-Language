"""
Build seed data for the `Writing` table from the Tatoeba corpus (CC-BY 2.0 FR).

Pivot on English: keep English sentences that have a direct translation in
Vietnamese, Japanese and Chinese (Mandarin, `cmn`). Assign LevelId by sentence
length (English word count). Export a SQL Server INSERT script + a CSV.

Input files (download from https://downloads.tatoeba.org/exports/per_language/):
    eng/eng_sentences.tsv.bz2, vie/vie_sentences.tsv.bz2,
    jpn/jpn_sentences.tsv.bz2, cmn/cmn_sentences.tsv.bz2,
    eng/eng-vie_links.tsv.bz2, eng/eng-jpn_links.tsv.bz2, eng/eng-cmn_links.tsv.bz2

Usage:
    python -I build_writing_seed.py <raw_dir> <out_dir> [--limit 5000] [--flores-dir <dir>]
"""
import argparse
import bz2
import csv
import random
import re
from collections import defaultdict
from pathlib import Path

# LevelId by English word count (inclusive upper bounds). 1 = easy, 2 = medium, 3 = hard.
LEVELS = [(1, 6), (2, 10), (3, 15)]
MIN_WORDS, MAX_WORDS = 3, 15


def read_sentences(path: Path) -> dict[int, str]:
    out = {}
    with bz2.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) >= 3:
                out[int(parts[0])] = parts[2].strip()
    return out


def read_links(path: Path, graph: dict[int, set[int]]) -> None:
    """Add links from a Tatoeba link file to an undirected graph."""
    if not path.exists():
        print(f"  (skip missing {path.name})")
        return
    with bz2.open(path, "rt", encoding="utf-8") as f:
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) >= 2:
                a, b = int(parts[0]), int(parts[1])
                graph[a].add(b)
                graph[b].add(a)


def pick(ids, texts: dict[int, str]) -> str | None:
    # Several translations may exist; take the shortest (usually the most literal).
    cands = sorted((texts[i] for i in ids if i in texts), key=lambda t: (len(t), t))
    return cands[0] if cands else None


def level_of(word_count: int) -> int:
    for level, upper in LEVELS:
        if word_count <= upper:
            return level
    return LEVELS[-1][0]


BAD = re.compile(r"[\"“”«»<>\[\]{}|#@_]|https?://|\d{3,}")


def ok(text: str) -> bool:
    return bool(text) and not BAD.search(text) and len(text) <= 200


FLORES_LANGS = {"en": "eng_Latn", "vi": "vie_Latn", "ja": "jpn_Jpan", "zh": "zho_Hans"}


def load_flores(root: Path, max_words: int, seen: set[str]) -> list[dict]:
    """Line-aligned FLORES-200 files: <root>/{dev,devtest}/<lang>.{dev,devtest}."""
    out = []
    for split in ("dev", "devtest"):
        cols = {}
        for key, code in FLORES_LANGS.items():
            with open(root / split / f"{code}.{split}", encoding="utf-8") as f:
                cols[key] = [line.strip() for line in f]
        for i, en in enumerate(cols["en"]):
            row = {k: cols[k][i] for k in cols}
            words = len(en.split())
            if words > max_words or en.lower() in seen:
                continue
            if not all(ok(t) for t in row.values()):
                continue
            seen.add(en.lower())
            out.append({"eid": f"{split}-{i + 1}", **row, "level": level_of(words),
                        "indirect": 0, "source": "flores200"})
    return out


def sql_str(s: str) -> str:
    return "N'" + s.replace("'", "''") + "'"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("raw_dir", type=Path)
    ap.add_argument("out_dir", type=Path)
    ap.add_argument("--limit", type=int, default=5000)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--flores-dir", type=Path, help="extracted flores200_dataset folder (optional top-up)")
    ap.add_argument("--flores-max-words", type=int, default=25)
    a = ap.parse_args()

    r = a.raw_dir
    eng = read_sentences(r / "eng_sentences.tsv.bz2")
    texts = {
        "vie": read_sentences(r / "vie_sentences.tsv.bz2"),
        "jpn": read_sentences(r / "jpn_sentences.tsv.bz2"),
        "cmn": read_sentences(r / "cmn_sentences.tsv.bz2"),
    }
    graph: dict[int, set[int]] = defaultdict(set)
    for pair in ["eng-vie", "eng-jpn", "eng-cmn", "vie-jpn", "vie-cmn", "jpn-cmn"]:
        read_links(r / f"{pair}_links.tsv.bz2", graph)

    rows, seen, n_indirect = [], set(), 0
    for eid, en in eng.items():
        direct = graph.get(eid)
        if not direct:
            continue
        # Prefer direct translations of the English sentence; otherwise fall back
        # to a translation of one of its direct translations (Tatoeba "indirect").
        tr, indirect = {}, False
        for l, t in texts.items():
            val = pick(direct, t)
            if val is None:
                hop2 = {y for x in direct if x not in eng for y in graph.get(x, ())}
                val = pick(hop2, t)
                indirect = indirect or val is not None
            tr[l] = val
        if not all(tr.values()):
            continue
        words = len(en.split())
        if not (MIN_WORDS <= words <= MAX_WORDS):
            continue
        if not all(ok(t) for t in (en, *tr.values())):
            continue
        key = en.lower()
        if key in seen:
            continue
        seen.add(key)
        n_indirect += indirect
        rows.append({"eid": eid, "en": en, "vi": tr["vie"], "ja": tr["jpn"],
                     "zh": tr["cmn"], "level": level_of(words), "indirect": int(indirect)})

    total = len(rows)
    print(f"  of which use an indirect translation: {n_indirect}")
    by_level = defaultdict(list)
    for row in rows:
        by_level[row["level"]].append(row)
    print(f"4-language aligned sentences after filtering: {total}")
    for lv in sorted(by_level):
        print(f"  Level {lv}: {len(by_level[lv])}")

    # Sample up to --limit, balanced across levels as far as possible.
    rnd = random.Random(a.seed)
    for lv in by_level:
        rnd.shuffle(by_level[lv])
    chosen, quota = [], a.limit // len(by_level)
    for lv in sorted(by_level):
        chosen += by_level[lv][:quota]
    leftovers = [x for lv in sorted(by_level) for x in by_level[lv][quota:]]
    chosen += leftovers[: max(0, a.limit - len(chosen))]
    for x in chosen:
        x["source"] = "tatoeba"

    # Top up from FLORES-200 (Wikipedia-style sentences, all 4 languages aligned).
    if a.flores_dir and len(chosen) < a.limit:
        extra = load_flores(a.flores_dir, a.flores_max_words, seen)
        print(f"FLORES candidates after filtering: {len(extra)}")
        extra.sort(key=lambda x: (len(x["en"].split()), x["en"]))
        chosen += extra[: a.limit - len(chosen)]

    # Tatoeba `cmn` mixes Traditional and Simplified script: normalise to Simplified.
    from opencc import OpenCC  # pip install opencc-python-reimplemented
    t2s, n_conv = OpenCC("t2s"), 0
    for x in chosen:
        zh = t2s.convert(x["zh"])
        n_conv += zh != x["zh"]
        x["zh"] = zh
    print(f"Chinese converted Traditional -> Simplified: {n_conv}")

    chosen.sort(key=lambda x: (x["level"], len(x["en"])))
    print(f"Exported: {len(chosen)}")
    for lv in sorted({x['level'] for x in chosen}):
        print(f"  Level {lv}: {sum(1 for x in chosen if x['level'] == lv)}")

    a.out_dir.mkdir(parents=True, exist_ok=True)
    with open(a.out_dir / "writing_seed.csv", "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["Source", "SourceId", "Indirect", "VietNamese", "English", "Japanese", "Chinese", "LevelId"])
        for x in chosen:
            w.writerow([x["source"], x["eid"], x["indirect"], x["vi"], x["en"], x["ja"], x["zh"], x["level"]])

    with open(a.out_dir / "writing_seed.sql", "w", encoding="utf-8-sig") as f:
        f.write("-- Sources: Tatoeba (https://tatoeba.org), CC-BY 2.0 FR;\n")
        f.write("--          FLORES-200 (https://github.com/facebookresearch/flores), CC-BY-SA 4.0\n")
        f.write(f"-- {len(chosen)} rows. LevelId: 1 = <=6 words, 2 = 7-10, 3 = 11+ (English)\n")
        f.write("SET NOCOUNT ON;\nBEGIN TRANSACTION;\n")
        for i in range(0, len(chosen), 500):  # SQL Server: max 1000 rows per VALUES
            f.write("INSERT INTO [Writing] ([VietNamese], [English], [Japanese], [Chinese], [LevelId]) VALUES\n")
            batch = chosen[i:i + 500]
            f.write(",\n".join(
                f"({sql_str(x['vi'])}, {sql_str(x['en'])}, {sql_str(x['ja'])}, {sql_str(x['zh'])}, {x['level']})"
                for x in batch))
            f.write(";\n")
        f.write("COMMIT;\n")


if __name__ == "__main__":
    main()
