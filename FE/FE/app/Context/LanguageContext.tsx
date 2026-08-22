"use client";

import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

export type Language = "vi" | "en";

type TranslationValue = {
    header: {
        searchPlaceholder: string;
        notificationsTitle: string;
        darkModeTitle: string;
        lightModeTitle: string;
        languageTitle: string;
        languageLabel: string;
        avatarAlt: string;
        myProfile: string;
        logOut: string;
        login: string;
        register: string;
    };
    auth: {
        login: {
            title: string;
            emailLabel: string;
            passwordLabel: string;
            submitButton: string;
            orContinueWith: string;
            noAccount: string;
            signIn: string;
        };
        register: {
            title: string;
            firstName: string;
            lastName: string;
            username: string;
            emailLabel: string;
            passwordLabel: string;
            confirmPassword: string;
            terms: string;
            createAccount: string;
            alreadyAccount: string;
            loginHere: string;
        };
    };
    home: {
        title: string;
        subtitle: string;
    };
    sidebar: {
        toolBrand: string;
        collapse: string;
        expand: string;
        dashboard: string;
        users: string;
        account: string;
        projects: string;
        calendar: string;
        docs: string;
        user: string;
        userEmail: string;
        usersSubmenu: {
            management: string;
            groups: string;
            allUsers: string;
            activeUsers: string;
            inactiveUsers: string;
            viewGroups: string;
            createGroup: string;
            managePermissions: string;
        };
        accountSubmenu: {
            profile: string;
            security: string;
            billing: string;
        };
        projectSubmenu: {
            allProjects: string;
            activeProjects: string;
            archived: string;
        };
    };
    profile: {
        fullName: string;
        email: string;
        changeAvatar: string;
        editField: string;
        saveField: string;
        cancelEdit: string;
        notProvided: string;
        loadError: string;
        avatarUpdateError: string;
        updateError: string;
        emptyFieldError: string;
        invalidEmailError: string;
    };
};

const translations: Record<Language, TranslationValue> = {
    vi: {
        header: {
            searchPlaceholder: "Tìm khóa học hoặc bài học...",
            notificationsTitle: "Thông báo",
            darkModeTitle: "Chế độ tối",
            lightModeTitle: "Chế độ sáng",
            languageTitle: "Đổi ngôn ngữ",
            languageLabel: "EN",
            avatarAlt: "Ảnh hồ sơ",
            myProfile: "Thông tin cá nhân",
            logOut: "Đăng xuất",
            login: "Đăng nhập",
            register: "Đăng ký",
        },
        auth: {
            login: {
                title: "Đăng nhập để tiếp tục học",
                emailLabel: "Email của bạn",
                passwordLabel: "Mật khẩu",
                submitButton: "Đăng nhập",
                orContinueWith: "Hoặc tiếp tục với",
                noAccount: "Chưa có tài khoản?",
                signIn: "Đăng ký ngay",
            },
            register: {
                title: "Tạo tài khoản học tập",
                firstName: "Tên",
                lastName: "Họ",
                username: "Tên người dùng",
                emailLabel: "Email của bạn",
                passwordLabel: "Mật khẩu",
                confirmPassword: "Xác nhận mật khẩu",
                terms: "Tôi đồng ý với",
                createAccount: "Tạo tài khoản",
                alreadyAccount: "Đã có tài khoản?",
                loginHere: "Đăng nhập ngay",
            },
        },
        home: {
            title: "Chào mừng bạn đến với Learn Language",
            subtitle: "Bắt đầu hành trình học ngôn ngữ của bạn và đổi ngôn ngữ để trải nghiệm toàn bộ nền tảng theo cách bạn muốn.",
        },
        sidebar: {
            toolBrand: "Học Ngôn Ngữ",
            collapse: "Thu gọn",
            expand: "Mở rộng",
            dashboard: "Bảng điều khiển",
            users: "Học viên",
            account: "Tài khoản",
            projects: "Khóa học",
            calendar: "Lịch học",
            docs: "Tài liệu",
            user: "Người dùng",
            userEmail: "user@example.com",
            usersSubmenu: {
                management: "Quản lý học viên",
                groups: "Nhóm học tập",
                allUsers: "Tất cả học viên",
                activeUsers: "Học viên đang học",
                inactiveUsers: "Học viên tạm nghỉ",
                viewGroups: "Xem nhóm",
                createGroup: "Tạo nhóm mới",
                managePermissions: "Quản lý quyền truy cập",
            },
            accountSubmenu: {
                profile: "Hồ sơ cá nhân",
                security: "Bảo mật",
                billing: "Gói học phí",
            },
            projectSubmenu: {
                allProjects: "Tất cả khóa học",
                activeProjects: "Khóa học đang học",
                archived: "Đã lưu trữ",
            },
        },
        profile: {
            fullName: "Họ và tên",
            email: "Email",
            changeAvatar: "Đổi ảnh đại diện",
            editField: "Chỉnh sửa",
            saveField: "Lưu",
            cancelEdit: "Hủy",
            notProvided: "Chưa cập nhật",
            loadError: "Không thể tải hồ sơ.",
            avatarUpdateError: "Cập nhật ảnh đại diện thất bại.",
            updateError: "Cập nhật hồ sơ thất bại.",
            emptyFieldError: "Trường này không được để trống.",
            invalidEmailError: "Vui lòng nhập email hợp lệ.",
        },
    },
    en: {
        header: {
            searchPlaceholder: "Search lessons or courses...",
            notificationsTitle: "Notifications",
            darkModeTitle: "Dark mode",
            lightModeTitle: "Light mode",
            languageTitle: "Change language",
            languageLabel: "VN",
            avatarAlt: "Profile picture",
            myProfile: "My profile",
            logOut: "Log out",
            login: "Log in",
            register: "Register",
        },
        auth: {
            login: {
                title: "Log in to continue learning",
                emailLabel: "Your email",
                passwordLabel: "Password",
                submitButton: "Log in",
                orContinueWith: "Or continue with",
                noAccount: "Don’t have an account?",
                signIn: "Sign up",
            },
            register: {
                title: "Create your learning account",
                firstName: "First name",
                lastName: "Last name",
                username: "Username",
                emailLabel: "Your email",
                passwordLabel: "Password",
                confirmPassword: "Confirm password",
                terms: "I agree to the",
                createAccount: "Create account",
                alreadyAccount: "Already have an account?",
                loginHere: "Log in here",
            },
        },
        home: {
            title: "Welcome to Learn Language",
            subtitle: "Start your language-learning journey and switch languages anytime to explore the platform in the way that suits you best.",
        },
        sidebar: {
            toolBrand: "Learn Language",
            collapse: "Collapse",
            expand: "Expand",
            dashboard: "Dashboard",
            users: "Learners",
            account: "Account",
            projects: "Courses",
            calendar: "Study calendar",
            docs: "Resources",
            user: "User",
            userEmail: "user@example.com",
            usersSubmenu: {
                management: "Learner Management",
                groups: "Study Groups",
                allUsers: "All Learners",
                activeUsers: "Active Learners",
                inactiveUsers: "Paused Learners",
                viewGroups: "View Groups",
                createGroup: "Create New Group",
                managePermissions: "Manage Access",
            },
            accountSubmenu: {
                profile: "Profile",
                security: "Security",
                billing: "Subscription",
            },
            projectSubmenu: {
                allProjects: "All Courses",
                activeProjects: "Current Courses",
                archived: "Archived",
            },
        },
        profile: {
            fullName: "Full Name",
            email: "Email",
            changeAvatar: "Change avatar",
            editField: "Edit",
            saveField: "Save",
            cancelEdit: "Cancel",
            notProvided: "Not provided",
            loadError: "Failed to load profile.",
            avatarUpdateError: "Failed to update avatar.",
            updateError: "Failed to update profile.",
            emptyFieldError: "This field cannot be empty.",
            invalidEmailError: "Please enter a valid email address.",
        },
    },
};

type LanguageContextType = {
    language: Language;
    toggleLanguage: () => void;
    t: TranslationValue;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState<Language>("vi");

    useEffect(() => {
        try {
            const stored = localStorage.getItem("language") as Language | null;
            if (stored === "vi" || stored === "en") {
                setLanguage(stored);
            } else {
                const browserLang = navigator.language.toLowerCase();
                setLanguage(browserLang.startsWith("vi") ? "vi" : "en");
            }
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem("language", language);
            document.documentElement.lang = language === "vi" ? "vi" : "en";
        } catch {
            // ignore
        }
    }, [language]);

    const toggleLanguage = () => {
        setLanguage((prev) => (prev === "vi" ? "en" : "vi"));
    };

    const value = useMemo(
        () => ({
            language,
            toggleLanguage,
            t: translations[language],
        }),
        [language]
    );

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}
