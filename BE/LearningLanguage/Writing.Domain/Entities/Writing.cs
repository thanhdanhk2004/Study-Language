namespace Writing.Domain.Entities
{
    public class Writing
    {
        public int WritingId { get; set; }
        public string VietNamese { get; set; }
        public string English { get; set; }
        public string Japanese { get; set; }
        public string Chinese { get; set; }
        public int LevelId { get; set; }

    }
}
