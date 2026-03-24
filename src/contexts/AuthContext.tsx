"use client";
import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  signup: (name: string, email: string, password: string) => Promise<{ error?: string }>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for existing session
    try {
      const stored = localStorage.getItem("hormoneiq_user");
      if (stored) setUser(JSON.parse(stored));
    } catch {}
    setLoading(false);
  }, []);

  const signup = async (name: string, email: string, password: string) => {
    // Check if user already exists
    const existing = localStorage.getItem(`hormoneiq_account_${email}`);
    if (existing) return { error: "An account with this email already exists." };
    if (password.length < 8) return { error: "Password must be at least 8 characters." };

    const newUser: User = {
      id: crypto.randomUUID(),
      email,
      name,
      createdAt: new Date().toISOString(),
    };
    // Store account (in real app this would be Supabase)
    localStorage.setItem(`hormoneiq_account_${email}`, JSON.stringify({ ...newUser, password }));
    localStorage.setItem("hormoneiq_user", JSON.stringify(newUser));
    setUser(newUser);
    return {};
  };

  const login = async (email: string, password: string) => {
    const stored = localStorage.getItem(`hormoneiq_account_${email}`);
    if (!stored) return { error: "No account found with this email." };
    const account = JSON.parse(stored);
    if (account.password !== password) return { error: "Incorrect password." };
    const { password: _, ...userData } = account;
    localStorage.setItem("hormoneiq_user", JSON.stringify(userData));
    setUser(userData);
    return {};
  };

  const logout = () => {
    localStorage.removeItem("hormoneiq_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
