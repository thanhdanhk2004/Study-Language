const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

const TOKEN_STORAGE_KEY = "auth_token";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

type RequestOptions = Omit<RequestInit, "body"> & {
    body?: unknown;
};

function buildUrl(path: string) {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    return `${API_BASE_URL}${normalizedPath}`;
}

function getStoredToken() {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null) {
    if (typeof window === "undefined") return;

    if (token) {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
}

export function getAuthToken() {
    return getStoredToken();
}

export function clearAuthToken() {
    setAuthToken(null);
}

function extractToken(payload: unknown): string | null {
    if (!payload || typeof payload !== "object") return null;

    const record = payload as Record<string, unknown>;

    const tokenKeys = ["token", "accessToken", "access_token", "jwt"];

    for (const key of tokenKeys) {
        const value = record[key];
        if (typeof value === "string" && value.trim()) {
            return value;
        }
    }

    for (const value of Object.values(record)) {
        const nestedToken = extractToken(value);
        if (nestedToken) {
            return nestedToken;
        }
    }

    return null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const token = getStoredToken();

    const headers = new Headers(options.headers || {});
    const body =
        options.body !== undefined && typeof options.body !== "string" && !(options.body instanceof FormData)
            ? JSON.stringify(options.body)
            : (options.body as BodyInit | undefined);
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    if (options.body !== undefined && !headers.has("Content-Type") && !(options.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(buildUrl(path), {
        ...options,
        headers,
        body,
    });

    const contentType = response.headers.get("content-type") || "";
    const responseData = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const message =
            typeof responseData === "object" && responseData && "message" in responseData
                ? (responseData as { message?: string }).message
                : "Request failed";
        throw new Error(message);
    }

    const tokenFromResponse = extractToken(responseData);
    if (tokenFromResponse) {
        setAuthToken(tokenFromResponse);
    }

    return responseData as T;
}

export const api = {
    get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "GET" }),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        request<T>(path, { ...options, method: "POST", body }),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        request<T>(path, { ...options, method: "PUT", body }),
    del: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "DELETE" }),
};

export default api;
