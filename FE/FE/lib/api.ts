import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from "axios"
import { Cookies } from "react-cookie"


const API_BASE_URL = process.env.NEXT_PUBLIC_API_BACKEND_URL



const cookies = new Cookies()

export const endpoints = {
    'register': `${API_BASE_URL}/auth/register`,
    'login': `${API_BASE_URL}/auth/login`,
    'refreshToken': `${API_BASE_URL}/auth/refresh-token`,
    'logout': `${API_BASE_URL}/auth/logout`,
    'getProfile': `${API_BASE_URL}/profile`,
    'updateProfile': `${API_BASE_URL}/profile`,
    'createFlashcardSet': `${API_BASE_URL}/flashcard-set`,
    'getFlashcardSets': `${API_BASE_URL}/flashcard-sets`,
    'getSharedFlashcardSets': `${API_BASE_URL}/flashcard-sets/shared`,
    'mergeFlashcardSets': `${API_BASE_URL}/flashcard-sets/merge`,
    'getFlashcardSet': (flashcardSetId: string | number) => `${API_BASE_URL}/flashcard-set/${flashcardSetId}`,
    'updateFlashcardSet': (flashcardSetId: string | number) => `${API_BASE_URL}/flashcard-set/${flashcardSetId}`,
    'getLanguages': `${API_BASE_URL}/language`,
    'createFlashcard': `${API_BASE_URL}/flashcard`,
    'updateFlashcard': `${API_BASE_URL}/flashcard`,
    'getListFlashcard': (flashcardSetId: string | number) => `${API_BASE_URL}/flashcards/${flashcardSetId}`,
    'updateProgressFlashcard': (flashcardId: string | number) => `${API_BASE_URL}/flashcard/${flashcardId}/progress`,
    'getFlashcardSetProgress': (flashcardSetId: string | number) => `${API_BASE_URL}/flashcard-set/${flashcardSetId}/progress`,
    'checkShareEmails': (flashcardSetId: string | number) => `${API_BASE_URL}/flashcard-set-share/${flashcardSetId}`,
    'shareFlashcardSet': (flashcardSetId: string | number) => `${API_BASE_URL}/flashcard-set-share/${flashcardSetId}`,
    'getSharePermissions': `${API_BASE_URL}/share-permissions`,
    'getSpeakingCharacters': `${API_BASE_URL}/speaking/characters`,
    'getSpeakingLanguages': `${API_BASE_URL}/speaking/languages`,
    'speakingConversations': `${API_BASE_URL}/speaking/conversations`,
    'sendSpeakingTurn': (conversationId: string | number) => `${API_BASE_URL}/speaking/conversations/${conversationId}/turns`,
    'endSpeakingConversation': (conversationId: string | number) => `${API_BASE_URL}/speaking/conversations/${conversationId}/end`,
    'getDashboard': `${API_BASE_URL}/dashboard`,
    'createListeningExercise': `${API_BASE_URL}/listening/exercises`,
    'getListeningExercises': `${API_BASE_URL}/listening/exercises`,
    'getListeningExercise': (exerciseId: string | number) => `${API_BASE_URL}/listening/exercises/${exerciseId}`,
    'updateListeningExercise': (exerciseId: string | number) => `${API_BASE_URL}/listening/exercises/${exerciseId}`,
    'submitListeningAttempt': (exerciseId: string | number) => `${API_BASE_URL}/listening/exercises/${exerciseId}/attempts`,
    'getWritingSentence': `${API_BASE_URL}/writing/sentence`,
    'getWritingParagraphTopic': `${API_BASE_URL}/writing/paragraphs/topic`,
    'getWritingParagraphUsage': `${API_BASE_URL}/writing/paragraphs/usage`,
    'submitWritingParagraph': `${API_BASE_URL}/writing/paragraphs`,
    'getWritingParagraphHistory': `${API_BASE_URL}/writing/paragraphs/history`,
}

// Backend keeps the refresh token in an HttpOnly cookie; it only ever returns the access token in the body.
type RefreshTokenResponse = {
    isSuccess: boolean;
    value: {
        accessToken: string;
    } | null;
}

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

function clearSessionAndRedirect() {
    cookies.remove('access_token', { path: '/' });
    if (typeof window !== 'undefined') {
        window.location.href = '/';
    }
}

let axiosInstance: AxiosInstance | null = null;

// Queues requests that hit 401 while a refresh is already in-flight, so we only call refresh-token once.
let isRefreshing = false;
let pendingRequests: Array<(token: string | null) => void> = [];

function subscribeTokenRefresh(callback: (token: string | null) => void) {
    pendingRequests.push(callback);
}

function onTokenRefreshed(token: string | null) {
    pendingRequests.forEach((callback) => callback(token));
    pendingRequests = [];
}

export const authApis = (): AxiosInstance => {
    if (axiosInstance) {
        return axiosInstance;
    }

    const instance = axios.create({
        baseURL: API_BASE_URL,
        // Needed so the browser attaches/receives the HttpOnly refreshToken cookie.
        withCredentials: true,
        headers: {
            'Content-Type': 'application/json',
        },
    });

    instance.interceptors.request.use((config) => {
        const token = cookies.get('access_token');
        if (token) {
            config.headers.set('Authorization', `Bearer ${token}`);
        }
        return config;
    });

    instance.interceptors.response.use(
        (response) => response,
        async (error: AxiosError) => {
            const originalRequest = error.config as RetryableRequestConfig | undefined;

            if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
                return Promise.reject(error);
            }

            if (isRefreshing) {
                return new Promise((resolve, reject) => {
                    subscribeTokenRefresh((token) => {
                        if (!token) {
                            reject(error);
                            return;
                        }
                        originalRequest.headers.set('Authorization', `Bearer ${token}`);
                        resolve(instance(originalRequest));
                    });
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // No body needed: the browser sends the HttpOnly refreshToken cookie automatically.
                const { data } = await axios.post<RefreshTokenResponse>(
                    endpoints.refreshToken,
                    {},
                    { withCredentials: true }
                );

                if (!data?.isSuccess || !data.value?.accessToken) {
                    throw new Error('Refresh token failed');
                }

                cookies.set('access_token', data.value.accessToken, { path: '/' });

                onTokenRefreshed(data.value.accessToken);
                originalRequest.headers.set('Authorization', `Bearer ${data.value.accessToken}`);
                return instance(originalRequest);
            } catch (refreshError) {
                onTokenRefreshed(null);
                clearSessionAndRedirect();
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }
    );

    axiosInstance = instance;
    return instance;
}

