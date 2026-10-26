namespace Speaking.Infractructure.Options
{
    public class AzureSpeechOptions
    {
        public string Key { get; set; } = "";
        /// <summary>Region of the Azure Speech resource, e.g. "southeastasia".</summary>
        public string Region { get; set; } = "";
    }
}
