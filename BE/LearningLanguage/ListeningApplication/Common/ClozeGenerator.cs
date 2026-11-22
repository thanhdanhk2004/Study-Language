using System.Text.RegularExpressions;

//Áp dụng cho việc tách câu thành từ 

namespace Listening.Application.Common
{
    //Một từ đã tách ra khỏi câu, gồm 3 phần: tiền tố, từ chính, hậu tố. Ví dụ "Hello!" sẽ tách thành ("", "Hello", "!").
    //chuỗi prefix là chỉ để lưu trữ dấu câu đứng trước từ còn chuỗi suffix là dấu câu đứng sau từ 
    public record Token(string prefix, string Word, string Suffix);
    public static class ClozeGenerator
    {
        //Từ nối ít giá trị học
        private static readonly HashSet<string> StopWords = new(StringComparer.OrdinalIgnoreCase)
        {
            "a","an","the","and","or","but","if","of","to","in","on","at","by","for","with","from","as",
        "is","are","was","were","be","been","am","do","does","did","it","its","this","that","these","those",
        "i","you","he","she","we","they","me","him","her","us","them","my","your","his","their","our",
        "not","no","so","than","then","there","here","will","would","can","could","should","may","might","must",
        "have","has","had"
        };

        //Bóc dấu câu
        private static readonly Regex EdgePunctuation = new(@"^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$", RegexOptions.Compiled);

        // Tiếng Trung/Nhật viết liền không có dấu cách nên mỗi chữ là một token. PHẢI khớp với CHARACTER_LANGUAGES
        // và tokenize() ở FE (lib/listening/cloze.ts), vì chỉ số lỗ do hai bên cùng tính.
        private static readonly HashSet<string> CharacterLanguages = new(StringComparer.OrdinalIgnoreCase) { "zh", "ja" };

        public static bool UsesCharacterTokens(string? languageCode)
            => languageCode is not null && CharacterLanguages.Contains(languageCode);

        // Chữ cái hoặc chữ số (L* và N* của Unicode, giống \p{L}\p{N} ở FE).
        private static bool IsLetterOrNumber(System.Text.Rune rune)
        {
            return System.Text.Rune.GetUnicodeCategory(rune) switch
            {
                System.Globalization.UnicodeCategory.UppercaseLetter
                or System.Globalization.UnicodeCategory.LowercaseLetter
                or System.Globalization.UnicodeCategory.TitlecaseLetter
                or System.Globalization.UnicodeCategory.ModifierLetter
                or System.Globalization.UnicodeCategory.OtherLetter
                or System.Globalization.UnicodeCategory.DecimalDigitNumber
                or System.Globalization.UnicodeCategory.LetterNumber
                or System.Globalization.UnicodeCategory.OtherNumber => true,
                _ => false
            };
        }

        // Mỗi chữ cái/chữ số là một token; dấu câu gắn vào hậu tố của chữ đứng trước (hoặc tiền tố nếu đứng đầu câu);
        // khoảng trắng bị bỏ.
        //Cắt câu tiếng trung hoặc tiếng Nhật thành từng chu
        private static List<Token> TokenizeCharacters(string sentence)
        {
            var tokens = new List<Token>();
            var pendingPrefix = new System.Text.StringBuilder();
            var suffixes = new List<System.Text.StringBuilder>();

            foreach (var rune in sentence.EnumerateRunes())
            {
                if (IsLetterOrNumber(rune))
                {
                    tokens.Add(new Token(pendingPrefix.ToString(), rune.ToString(), string.Empty));
                    suffixes.Add(new System.Text.StringBuilder());
                    pendingPrefix.Clear();
                }
                else if (!System.Text.Rune.IsWhiteSpace(rune))
                {
                    if (tokens.Count == 0) pendingPrefix.Append(rune.ToString());
                    else suffixes[^1].Append(rune.ToString());
                }
            }

            return tokens.Select((t, i) => t with { Suffix = suffixes[i].ToString() }).ToList();
        }

        //Tách câu thành từ
        public static List<Token> Tokenize(string sentence, string? languageCode = null)
        {
            if (UsesCharacterTokens(languageCode))
                return TokenizeCharacters(sentence);

            return sentence
                .Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)   // tách theo khoảng trắng
                .Select(raw =>
                {
                    var m = EdgePunctuation.Match(raw);
                    return new Token(m.Groups[1].Value, m.Groups[2].Value, m.Groups[3].Value);
                })
                .ToList();
        }

        /// <summary>Trả về chỉ số (đã sắp xếp) của các từ cần đục lỗ.</summary>
        /// Chọn từ bị đục lỗ
        public static List<int> PickBlankIndexes(
            string sentence, int ratio, int seed = 0, bool preferContentWords = true, int maxConsecutive = 2,
            string? languageCode = null)
        {
            var tokens = Tokenize(sentence, languageCode);
            // Token chỉ có dấu câu (vd "—") có Word rỗng, không bao giờ được đục.
            var eligible = tokens.Select((t, i) => (Token: t, Index: i)).Where(x => x.Token.Word.Length > 0).ToList();
            if (eligible.Count == 0) return new List<int>();

            var wanted = Math.Min(eligible.Count,
                Math.Max(1, (int)Math.Round(eligible.Count * ratio / 100.0, MidpointRounding.AwayFromZero)));
            var random = new Random(seed * 7919 + sentence.Length);

            var ranked = eligible
                .Select(x => new
                {
                    x.Index,
                    // Từ dài đáng luyện hơn; số ngẫu nhiên để phá thế hòa giữa các câu.
                    Score = (preferContentWords && StopWords.Contains(x.Token.Word) ? 0 : 10 + Math.Min(x.Token.Word.Length, 12))
                            + random.NextDouble() * 6
                })
                .OrderByDescending(x => x.Score)
                .ToList();

            var chosen = new HashSet<int>();
            int RunLength(int index)
            {
                var length = 1;
                for (var i = index - 1; chosen.Contains(i); i--) length++;
                for (var i = index + 1; chosen.Contains(i); i++) length++;
                return length;
            }

            // Lượt 1: chọn theo điểm, không để quá maxConsecutive lỗ liền nhau.
            foreach (var candidate in ranked)
            {
                if (chosen.Count >= wanted) break;
                if (RunLength(candidate.Index) <= maxConsecutive) chosen.Add(candidate.Index);
            }
            // Lượt 2: tỉ lệ cao thì lượt 1 chưa đủ, bù bằng từ tạo chuỗi liền ngắn nhất.
            while (chosen.Count < wanted)
            {
                var best = ranked.Where(c => !chosen.Contains(c.Index)).OrderBy(c => RunLength(c.Index)).First();
                chosen.Add(best.Index);
            }

            return chosen.OrderBy(i => i).ToList();
        }
    }
}
