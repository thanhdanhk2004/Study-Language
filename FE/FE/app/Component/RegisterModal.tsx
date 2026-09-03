"use client";

import Image from "next/image";
import { useState, type ChangeEvent, type FormEvent } from "react";
import axios from "axios";
import { Eye, EyeOff, X } from "lucide-react";
import { createPortal } from "react-dom";
import { authApis, endpoints } from "../../lib/api";
import { uploadImageToCloudinary } from "../../lib/cloudinary";

type RegisterModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSwitchToLogin: () => void;
};

type RegisterApiResponse = {
    isSuccess: boolean;
    error?: {
        code?: string;
        message?: string;
    };
};

export default function RegisterModal({ isOpen, onClose, onSwitchToLogin }: RegisterModalProps) {
    const [formData, setFormData] = useState({
        fullName: "",
        username: "",
        email: "",
        password: "",
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    if (!isOpen || typeof document === "undefined") {
        return null;
    }

    function handleChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }



    function validate() {
        const { fullName, username, email, password } = formData;

        if (!fullName.trim()) {
            return "Please enter full name.";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return "Please enter a valid email address.";
        }

        if (!username.trim()) {
            return "Please enter username.";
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

        const validationMessage = validate();

        if (validationMessage) {
            setError(validationMessage);
            return;
        }

        setIsLoading(true);

        try {
            const api = authApis();

            const payload: Record<string, unknown> = {
                fullName: formData.fullName.trim(),
                username: formData.username.trim(),
                email: formData.email.trim(),
                password: formData.password,
            };



            const response = await api.post<RegisterApiResponse>(endpoints.register, payload);
            const responseData = response.data;

            if (responseData?.isSuccess) {
                setSuccess("Registration successful. Redirecting to login...");
                setTimeout(() => {
                    onSwitchToLogin();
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

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
            onClick={onClose}
        >
            <div
                className="flex w-full max-w-4xl max-h-[90vh] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900 lg:flex-row"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="hidden items-center justify-center bg-gradient-to-br from-cyan-50 via-white to-sky-100 p-8 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 lg:flex lg:w-1/2">
                    <div className="text-center">
                        <div className="relative mx-auto h-64 w-64">
                            <Image
                                src="/globe.svg"
                                alt="Register illustration"
                                fill
                                className="object-contain"
                            />
                        </div>
                        <h3 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">
                            Create your account
                        </h3>
                        <p className="mt-2 text-sm text-gray-600 dark:text-slate-300">
                            Join quickly and get started right away.
                        </p>
                    </div>
                </div>

                <div className="max-h-[90vh] flex-1 overflow-y-auto p-6 lg:w-1/2">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="w-9" />
                        <h2 className="flex-1 text-center text-xl font-bold text-gray-900 dark:text-white">
                            Create an account
                        </h2>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:text-slate-300 dark:hover:bg-slate-800"
                            aria-label="Close modal"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {isLoading ? (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                            <div className="flex flex-col items-center rounded-xl bg-white px-8 py-6 shadow-xl">
                                <svg className="h-10 w-10 animate-spin text-cyan-500" viewBox="0 0 24 24">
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

                                <p className="mt-4 text-sm font-medium">Creating your account...</p>
                                <p className="mt-1 text-xs text-gray-500">Please wait a moment.</p>
                            </div>
                        </div>
                    ) : null}

                    <div className="max-h-[calc(90vh-72px)] overflow-y-auto pr-1">
                        <form className="space-y-3" noValidate onSubmit={handleSubmit}>
                            <div className="mx-auto w-full max-w-[90%]">
                                <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    name="fullName"
                                    id="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    required
                                    className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 dark:border-gray-600 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-500 dark:focus:border-cyan-500"
                                    placeholder="Nguyen Van A"
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="mx-auto w-full max-w-[90%]">
                                <label htmlFor="email" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    id="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 dark:border-gray-600 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-500 dark:focus:border-cyan-500"
                                    placeholder="name@company.com"
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="mx-auto w-full max-w-[90%]">
                                <label htmlFor="username" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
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
                                    className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 dark:border-gray-600 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-500 dark:focus:border-cyan-500"
                                    placeholder="John Doe"
                                />
                            </div>

                            <div className="mx-auto w-full max-w-[90%]">
                                <label htmlFor="password" className="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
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
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 pr-10 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 dark:border-gray-600 dark:bg-gray-700 dark:placeholder-gray-400 dark:text-white dark:focus:ring-cyan-500 dark:focus:border-cyan-500"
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



                            {error ? (
                                <div className="mx-auto w-full max-w-[90%]">
                                    <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                                        {error}
                                    </p>
                                </div>
                            ) : null}
                            {success ? (
                                <div className="mx-auto w-full max-w-[90%]">
                                    <p className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-600">
                                        {success}
                                    </p>
                                </div>
                            ) : null}

                            <div className="mx-auto w-full max-w-[90%]">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`mb-4 w-full rounded-lg py-2.5 text-white ${isLoading ? "cursor-not-allowed bg-gray-400" : "bg-cyan-500 hover:bg-cyan-600"}`}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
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
                            </div>

                            <div className="mx-auto w-full max-w-[90%]">
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-800 shadow-sm transition duration-200 hover:bg-gray-50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sky-500/30"
                                        aria-label="Continue with Google"
                                    >
                                        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                                            <path fill="#4285F4" d="M21.6 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                        </svg>
                                        <span className="text-sm font-medium text-gray-800">Google</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-800 shadow-sm transition duration-200 hover:bg-gray-50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                        aria-label="Continue with Facebook"
                                    >
                                        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                                            <path fill="#1877F2" d="M22.675 0H1.325C.593 0 0 .593 0 1.326v21.348C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.894-4.788 4.66-4.788 1.325 0 2.464.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116C23.407 24 24 23.407 24 22.674V1.326C24 .593 23.407 0 22.675 0z" />
                                        </svg>
                                        <span className="text-sm font-medium text-gray-800">Facebook</span>
                                    </button>
                                </div>
                            </div>

                            <p className="text-center text-sm font-light text-gray-500 dark:text-gray-400">
                                Already have an account?{" "}
                                <button
                                    type="button"
                                    onClick={onSwitchToLogin}
                                    className="font-medium text-primary-600 hover:underline dark:text-primary-500"
                                >
                                    Log in here
                                </button>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}