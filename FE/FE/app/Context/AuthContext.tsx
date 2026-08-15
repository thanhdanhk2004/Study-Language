"use client";

import { Cookies } from "react-cookie";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { jwtDecode, type JwtPayload } from "jwt-decode";

type AuthContextType = {
    isLogin: boolean;
    role: string;
    login: (token: string) => void;
    logout: () => void;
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
    role: "",
    login: () => undefined,
    logout: () => undefined,
};

export const AuthContext = createContext<AuthContextType>(defaultAuthContext);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const cookies = new Cookies();
    const [isLogin, setIsLogin] = useState(false);
    const [role, setRole] = useState("");

    const getRoleFromToken = (token: string) => {
        try {
            const decoded = jwtDecode<JwtRolePayload>(token);
            return typeof decoded.role === "string" ? decoded.role : "";
        } catch {
            return "";
        }
    };

    useEffect(() => {
        const token = cookies.get<string>("access_token");
        if (token) {
            setIsLogin(true);
            setRole(getRoleFromToken(token));
        }
    }, []);

    const login = (token: string) => {
        cookies.set("access_token", token, { path: "/" });
        setIsLogin(true);
        setRole(getRoleFromToken(token));
    };

    const logout = () => {
        cookies.remove("access_token", { path: "/" });
        setIsLogin(false);
        setRole("");
    };

    return (
        <AuthContext.Provider value={{ isLogin, role, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};