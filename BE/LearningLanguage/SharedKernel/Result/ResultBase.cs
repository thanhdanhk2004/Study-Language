namespace SharedKernel.Result
{
    public class ResultBase<T> : Result
    {
        public T? Value { get; }
        private ResultBase(T value)
        : base(true, Error.None)
        {
            Value = value;
        }

        private ResultBase(Error error)
            : base(false, error)
        {
        }

        public static ResultBase<T> Success(T value)
        {
            return new ResultBase<T>(value);
        }

        public new static ResultBase<T> Failure(Error error)
        {
            return new ResultBase<T>(error);
        }
    }
}
