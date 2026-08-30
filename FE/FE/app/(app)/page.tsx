'use client';

import DashboardHome from "../Component/DashboardHome";
import LoginModal from "../Component/LoginModal";
import { useAuth } from "../Context/AuthContext";

export default function Home() {
  const { isAuthReady, isLogin } = useAuth();

  return (
    <>
      <DashboardHome />
      <LoginModal
        isOpen={isAuthReady && !isLogin}
        onClose={() => undefined}
        onSwitchToRegister={() => undefined}
      />
    </>
  );
}
