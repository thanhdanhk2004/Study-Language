"use client";

import Image from "next/image";
import axios from "axios";
import { Camera, Check, Loader2, Pencil, X } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { authApis, endpoints } from "../../../../lib/api";
import { uploadImageToCloudinary } from "../../../../lib/cloudinary";
import { useLanguage } from "../../../Context/LanguageContext";
import { useAuth } from "../../../Context/AuthContext";

type ProfileData = {
    fullname: string;
    email: string;
    avatar: string;
};

type ProfileApiResponse = {
    isSuccess: boolean;
    value?: {
        fullName?: string;
        email?: string;
        avatar?: string;
    };
    error?: {
        code?: string;
        message?: string;
    };
};

type FieldKey = "fullname" | "email";

function isValidImageSrc(src: string): boolean {
    return /^https?:\/\//i.test(src) || src.startsWith("/");
}

export default function Profile() {
    const { t } = useLanguage();
    const { setAvatarUrl } = useAuth();
    const [profile, setProfile] = useState<ProfileData>({ fullname: "", email: "", avatar: "" });
    const [isLoading, setIsLoading] = useState(true);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [editingField, setEditingField] = useState<FieldKey | null>(null);
    const [fieldValue, setFieldValue] = useState("");
    const [isSavingField, setIsSavingField] = useState(false);
    const [error, setError] = useState("");
    const avatarInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        async function fetchProfile() {
            setIsLoading(true);
            setError("");

            try {
                const api = authApis();
                const response = await api.get<ProfileApiResponse>(endpoints.getProfile);
                const data = response.data?.value;
                console.log("Profile data fetched:", data);

                if (data) {
                    setProfile({
                        fullname: data.fullName ?? "",
                        email: data.email ?? "",
                        avatar: data.avatar ?? "",
                    });
                }
            }
            catch (err) {
                setError(
                    axios.isAxiosError<ProfileApiResponse>(err)
                        ? err.response?.data?.error?.message ?? t.profile.loadError
                        : t.profile.loadError
                );
            }
            finally {
                setIsLoading(false);
            }
        }

        fetchProfile();
    }, [t.profile.loadError]);

    async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) {
            return;
        }

        setIsUploadingAvatar(true);
        setError("");

        try {
            const avatarUrl = await uploadImageToCloudinary(file);
            const api = authApis();
            const response = await api.patch<ProfileApiResponse>(endpoints.updateProfile, { avatar: avatarUrl });

            if (response.data?.isSuccess) {
                setProfile((prev) => ({ ...prev, avatar: avatarUrl }));
                setAvatarUrl(avatarUrl);
                return;
            }

            setError(response.data?.error?.message ?? t.profile.avatarUpdateError);
        }
        catch (err) {
            setError(
                axios.isAxiosError<ProfileApiResponse>(err)
                    ? err.response?.data?.error?.message ?? t.profile.avatarUpdateError
                    : t.profile.avatarUpdateError
            );
        }
        finally {
            setIsUploadingAvatar(false);
        }
    }

    function startEditing(field: FieldKey) {
        setEditingField(field);
        setFieldValue(profile[field]);
        setError("");
    }

    function cancelEditing() {
        setEditingField(null);
        setFieldValue("");
    }

    async function saveField() {
        if (!editingField) {
            return;
        }

        const value = fieldValue.trim();

        if (!value) {
            setError(t.profile.emptyFieldError);
            return;
        }

        if (editingField === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            setError(t.profile.invalidEmailError);
            return;
        }

        setIsSavingField(true);
        setError("");

        try {
            const api = authApis();
            const payloadKey = editingField === "fullname" ? "fullName" : editingField;
            const response = await api.patch<ProfileApiResponse>(endpoints.updateProfile, { [payloadKey]: value });

            if (response.data?.isSuccess) {
                setProfile((prev) => ({ ...prev, [editingField]: value }));
                setEditingField(null);
                return;
            }

            setError(response.data?.error?.message ?? t.profile.updateError);
        }
        catch (err) {
            setError(
                axios.isAxiosError<ProfileApiResponse>(err)
                    ? err.response?.data?.error?.message ?? t.profile.updateError
                    : t.profile.updateError
            );
        }
        finally {
            setIsSavingField(false);
        }
    }

    if (isLoading) {
        return (
            <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center pt-20 lg:pl-64">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <section className="flex min-h-[calc(100vh-5rem)] w-full items-center justify-center px-4 pt-20 pb-10 lg:pl-64">
            <div className="w-full max-w-xl rounded-2xl border border-gray-200 bg-white p-8 shadow-md">
                <div className="flex flex-col items-center">
                    <div className="relative h-28 w-28">
                        <div className="relative h-28 w-28 overflow-hidden rounded-full bg-indigo-100">
                            {profile.avatar && isValidImageSrc(profile.avatar) ? (
                                <Image
                                    src={profile.avatar}
                                    alt="Avatar"
                                    fill
                                    className="object-cover"
                                />
                            ) : (
                                <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-indigo-600">
                                    {profile.fullname.charAt(0).toUpperCase() || "?"}
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => avatarInputRef.current?.click()}
                            disabled={isUploadingAvatar}
                            aria-label={t.profile.changeAvatar}
                            className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {isUploadingAvatar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                        </button>

                        <input
                            ref={avatarInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleAvatarChange}
                        />
                    </div>


                </div>

                {error ? (
                    <p className="mt-6 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                        {error}
                    </p>
                ) : null}

                <div className="mt-8 space-y-4">
                    <ProfileField
                        label={t.profile.fullName}
                        value={profile.fullname}
                        isEditing={editingField === "fullname"}
                        isSaving={isSavingField}
                        editValue={fieldValue}
                        onEditValueChange={setFieldValue}
                        onStartEdit={() => startEditing("fullname")}
                        onCancel={cancelEditing}
                        onSave={saveField}
                        notProvidedLabel={t.profile.notProvided}
                        editAria={t.profile.editField}
                        saveAria={t.profile.saveField}
                        cancelAria={t.profile.cancelEdit}
                    />

                    <ProfileField
                        label={t.profile.email}
                        value={profile.email}
                        isEditing={editingField === "email"}
                        isSaving={isSavingField}
                        editValue={fieldValue}
                        onEditValueChange={setFieldValue}
                        onStartEdit={() => startEditing("email")}
                        onCancel={cancelEditing}
                        onSave={saveField}
                        type="email"
                        notProvidedLabel={t.profile.notProvided}
                        editAria={t.profile.editField}
                        saveAria={t.profile.saveField}
                        cancelAria={t.profile.cancelEdit}
                    />
                </div>
            </div>
        </section>
    );
}

type ProfileFieldProps = {
    label: string;
    value: string;
    isEditing: boolean;
    isSaving: boolean;
    editValue: string;
    onEditValueChange: (value: string) => void;
    onStartEdit: () => void;
    onCancel: () => void;
    onSave: () => void;
    type?: string;
    notProvidedLabel: string;
    editAria: string;
    saveAria: string;
    cancelAria: string;
};

function ProfileField({
    label,
    value,
    isEditing,
    isSaving,
    editValue,
    onEditValueChange,
    onStartEdit,
    onCancel,
    onSave,
    type = "text",
    notProvidedLabel,
    editAria,
    saveAria,
    cancelAria,
}: ProfileFieldProps) {
    return (
        <div className="rounded-lg border border-gray-300 px-4 py-3">
            <label className="block text-xs font-medium text-gray-600">{label}</label>

            {isEditing ? (
                <div className="mt-1 flex items-center gap-2">
                    <input
                        type={type}
                        value={editValue}
                        onChange={(event) => onEditValueChange(event.target.value)}
                        autoFocus
                        disabled={isSaving}
                        className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm text-gray-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />

                    <button
                        type="button"
                        onClick={onSave}
                        disabled={isSaving}
                        aria-label={`${saveAria} ${label}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSaving}
                        aria-label={cancelAria}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-100 text-gray-600 transition hover:bg-gray-200"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            ) : (
                <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-gray-900">{value || notProvidedLabel}</span>

                    <button
                        type="button"
                        onClick={onStartEdit}
                        aria-label={`${editAria} ${label}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-gray-500 transition hover:bg-gray-100 hover:text-indigo-600"
                    >
                        <Pencil className="h-4 w-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
