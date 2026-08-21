"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent, type MouseEvent } from "react";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import { authApis, endpoints } from "../../../lib/api";
import { useLanguage } from "../../Context/LanguageContext";
import { uploadImageToCloudinary } from "../../../lib/cloudinary";

export default function Register() {
    const { t } = useLanguage();
    const router = useRouter();
    const [formData, setFormData] = useState({
        fullname: "",
        username: "",
        email: "",
        password: "",
    });
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    type RegisterApiResponse = {
        isSuccess: boolean;
        error?: {
            code?: string;
            message?: string;
        };
    };

    function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }

    function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0] ?? null;
        setAvatarFile(file);
    }

    function validate() {
        const { fullname, username, email, password } = formData;

        if (!username.trim()) {
            return "Please enter username.";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return "Please enter a valid email address.";
        }
        if (password.length < 6) {
            return "Password must be at least 6 characters long.";
        }
        return "";
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");

        // Validate trước
        const validationMessage = validate();

        if (validationMessage) {
            setError(validationMessage);
            return;
        }

        // Chỉ tới đây mới loading
        setIsLoading(true);

        try {
            const api = authApis();

            const payload: Record<string, unknown> = {
                fullname: formData.fullname.trim(),
                username: formData.username.trim(),
                email: formData.email.trim(),
                password: formData.password,
            };

            if (avatarFile) {
                const avatarUrl = await uploadImageToCloudinary(avatarFile);
                payload.avatar = avatarUrl;
            }

            const response = await api.post<RegisterApiResponse>(endpoints.register, payload);
            const responseData = response.data;

            if (responseData?.isSuccess) {
                setSuccess("Registration successful. Redirecting to login...");
                setTimeout(() => {
                    router.push("/user/login");
                }, 1000);
                return;
            }

            setError(responseData?.error?.message ?? "Registration failed. Please try again.");
        }
        catch (err) {
            if (axios.isAxiosError<RegisterApiResponse>(err)) {
                setError(
                    err.response?.data?.error?.message
                    ?? err.message
                    ?? "Registration failed. Please try again."
                );

                return;
            }

            setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
        }
        finally {
            setIsLoading(false);
        }
    }

    return (
        <section className="bg-gray-50 dark:bg-gray-900 min-h-screen">
            {isLoading ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="flex flex-col items-center rounded-xl bg-white px-8 py-6 shadow-xl">
                        <svg
                            className="h-10 w-10 animate-spin text-cyan-500"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                                fill="none"
                                className="opacity-25"
                            />
                            <path
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                className="opacity-75"
                            />
                        </svg>

                        <p className="mt-4 text-sm font-medium">
                            Creating your account...
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                            Please wait a moment.
                        </p>
                    </div>
                </div>
            ) : null}
            <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto min-h-screen">
                <div className="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                    <div className="p-6 space-y-3 md:space-y-4 sm:p-8">
                        <h1 className="text-center text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                            Create an account
                        </h1>
                        <form className="space-y-3 md:space-y-4" noValidate onSubmit={handleSubmit}>

                            <div>
                                <label
                                    htmlFor="fullname"
                                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                                >
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="fullname"
                                    id="fullname"
                                    value={formData.fullname}
                                    onChange={handleChange}
                                    required
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    placeholder="Nguyen Van A"
                                    disabled={isLoading}
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                                >
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    placeholder="name@company.com"
                                    disabled={isLoading}
                                />
                            </div>


                            <div>
                                <label
                                    htmlFor="username"
                                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                                >
                                    Username
                                </label>
                                <input
                                    type="text"
                                    name="username"
                                    id="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                    disabled={isLoading}
                                    className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    placeholder="John Doe"
                                />
                            </div>
                            <div>
                                <label
                                    htmlFor="password"
                                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                                >
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        id="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        disabled={isLoading}
                                        placeholder="••••••••"
                                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 pr-10 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                        className="absolute inset-y-0 right-3 flex items-center text-gray-500 transition hover:text-gray-700 dark:text-slate-300 dark:hover:text-white"
                                        tabIndex={-1}
                                        disabled={isLoading}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="avatar"
                                    className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                                >
                                    Avatar
                                </label>
                                <input
                                    type="file"
                                    name="avatar"
                                    id="avatar"
                                    accept="image/*"
                                    onChange={handleAvatarChange}
                                    disabled={isLoading}
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 dark:text-gray-300"
                                />
                            </div>

                            {error ? (
                                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                                    {error}
                                </p>
                            ) : null}
                            {success ? (
                                <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-600">
                                    {success}
                                </p>
                            ) : null}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className={`mb-4 w-full rounded-lg py-2.5 text-white ${isLoading
                                    ? "cursor-not-allowed bg-gray-400"
                                    : "bg-cyan-500 hover:bg-cyan-600"
                                    }`}
                            >
                                {isLoading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <svg
                                            className="h-5 w-5 animate-spin"
                                            viewBox="0 0 24 24"
                                        >
                                            <circle
                                                cx="12"
                                                cy="12"
                                                r="10"
                                                stroke="currentColor"
                                                strokeWidth="4"
                                                fill="none"
                                                className="opacity-25"
                                            />
                                            <path
                                                fill="currentColor"
                                                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                                className="opacity-75"
                                            />
                                        </svg>

                                        Creating account...
                                    </span>
                                ) : (
                                    "Create account"
                                )}
                            </button>
                            <div className="mt-4 flex items-center">
                                <div className="flex-grow border-t border-gray-300" />
                                <span className="mx-4 flex-shrink text-sm text-gray-500">
                                    Or continue with
                                </span>
                                <div className="flex-grow border-t border-gray-300" />
                            </div>
                            <div className="mb-6 grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    className="flex items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white py-3 px-4 text-sm font-medium text-gray-800 shadow-sm transition duration-200 hover:bg-gray-50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                                    aria-label="Continue with Google"
                                >
                                    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                                        <path fill="#4285F4" d="M21.6 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    Google
                                </button>
                                <button
                                    type="button"
                                    className="flex items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white py-3 px-4 text-sm font-medium text-gray-800 shadow-sm transition duration-200 hover:bg-gray-50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                    aria-label="Continue with Facebook"
                                >
                                    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                                        <path fill="#1877F2" d="M22.675 0H1.325C.593 0 0 .593 0 1.326v21.348C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.894-4.788 4.66-4.788 1.325 0 2.464.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.407 24 24 23.407 24 22.674V1.326C24 .593 23.407 0 22.675 0z" />
                                    </svg>
                                    Facebook
                                </button>
                            </div>
                            <p className="text-sm text-center font-light text-gray-500 dark:text-gray-400">
                                Already have an account?{" "}
                                <a
                                    href="/user/login"
                                    className="font-medium text-primary-600 hover:underline dark:text-primary-500"
                                >
                                    Log in here                                </a>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </section>

    )
}