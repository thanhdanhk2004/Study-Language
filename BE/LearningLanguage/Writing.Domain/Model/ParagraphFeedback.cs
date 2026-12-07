using System;
using System.Collections.Generic;
using System.Text;

namespace Writing.Domain.Model
{
    //record ở đây tương đương với class nhưng không có các phương thức, chỉ có các thuộc tính, constructor và được sử dụng để lưu trữ dữ liệu
    //Tieu chi chấm điểm cho đoạn
    public record ParagraphCriteria(double Grammar, double Vocabulary, double Coherence, double Cohesion, double TaskAchievement);
    
    //1 Lỗi trong bài 
    public record WritingIssue(string Category, string Original, string Suggestion, string Explanation);

    //Nhung thong tin Al tra ve bai viet
    public record AiGrade(ParagraphCriteria Criteria, List<WritingIssue> Issues, string Rewritten);

    // Feedback cho 1 đoạn văn
    public record ParagraphFeedback(double OverallScore, ParagraphCriteria Criteria, List<WritingIssue> Issues, string Rewritten);

    //So lan lam bai 
    public record ParagraphUsage(int Used, int Limit);

    //Topic duoc tra ve
    public record TopicResponse(int TopicId, string TopicVietNamese, string TopicEnglish);

    //submit bai viet
    public record SubmitParagraphResponse(ParagraphFeedback Feedback, ParagraphUsage Usage);

    //Lich su lam bai
    public record ParagraphItemHistory(int submissionId, string TopicVietNamese, string TopicEnglish, int levelId, string Language, double score, DateTime SubmissionDate);

    //Chi tiet bai da lam
    public record ParagraphDetailHistory(int submissionId, string TopicVietNamese, string TopicEnglish, int levelId, string Language, DateTime SubmissionDate, string Content, ParagraphFeedback Feedback);
}
