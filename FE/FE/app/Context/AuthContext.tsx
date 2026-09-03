"use client";

import { Cookies } from "react-cookie";
import { createContext, startTransition, useContext, useEffect, useState, type ReactNode } from "react";
import { jwtDecode, type JwtPayload } from "jwt-decode";

type AuthContextType = {
    isLogin: boolean;
    isAuthReady: boolean;
    role: string;
    avatarUrl: string;
    login: (token: string) => void;
    logout: () => void;
    setAvatarUrl: (avatarUrl: string) => void;
};

type AuthProviderProps = {
    children: ReactNode;
};

type JwtRolePayload = JwtPayload & {
    role?: string;
    [key: string]: unknown;
};

const defaultAuthContext: AuthContextType = {
    isLogin: false,
    isAuthReady: false,
    role: "",
    avatarUrl: "/avatar.png",
    login: () => undefined,
    logout: () => undefined,
    setAvatarUrl: () => undefined,
};

export const AuthContext = createContext<AuthContextType>(defaultAuthContext);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [isLogin, setIsLogin] = useState(false);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [role, setRole] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("/avatar.png");

    const getRoleFromToken = (token: string) => {
        try {
            const decoded = jwtDecode<JwtRolePayload>(token);
            return typeof decoded.role === "string" ? decoded.role : "";
        } catch {
            return "";
        }
    };

    useEffect(() => {
        const cookies = new Cookies();
        const token = cookies.get<string>("access_token");

        startTransition(() => {
            if (token) {
                setIsLogin(true);
                setRole(getRoleFromToken(token));
            }

            setIsAuthReady(true);
        });
    }, []);

    const login = (token: string) => {
        const cookies = new Cookies();
        cookies.set("access_token", token, { path: "/" });
        setIsLogin(true);
        setRole(getRoleFromToken(token));
    };

    const logout = () => {
        const cookies = new Cookies();
        cookies.remove("access_token", { path: "/" });
        setIsLogin(false);
        setRole("");
        setAvatarUrl("/avatar.png");
    };

    return (
        <AuthContext.Provider value={{ isLogin, isAuthReady, role, avatarUrl, login, logout, setAvatarUrl }}>
            {children}
        </AuthContext.Provider>
    );
};