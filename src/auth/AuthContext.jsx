import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getUserProfile, login, logout, onAuthChange, signup } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(null); // Firebase user
  const [profile, setProfile] = useState(null); // Firestore Users/{uid}
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthChange(async (user) => {
      setAuthUser(user);

      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const p = await getUserProfile(user.uid);
      setProfile(p);
      setLoading(false);
    });

    return unsub;
  }, []);

  const value = useMemo(
    () => ({
      user: authUser,
      profile,
      loading,
      isAuthenticated: !!authUser,
      signup: (payload) => signup(payload),
      login: (payload) => login(payload),
      logout: () => logout(),
    }),
    [authUser, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

