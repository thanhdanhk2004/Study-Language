namespace SharedKernel.Result
{
    public class Result
    {
        public bool IsSuccess { get; set; }
        public Error Error { get; set; }
        protected Result(bool isSuccess, Error error)
        {
            IsSuccess = isSuccess;
            Error = error;
        }

        public static Result Success(string message = "")
        {
            return new Result(true, Error.None);
        }

        public static Result Failure(Error error)
        {
            return new Result(false, error);
        }
    }
}
