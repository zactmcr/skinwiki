// src/context/AuthContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Define the shape of a User
export interface UserProfile {
  name: string;
  email: string;
  skinType?: 'dry' | 'oily' | 'combination' | 'normal' | 'sensitive';
  climate?: 'dry' | 'humid' | 'temperate' | 'polluted';
  location?: string;
  goals?: string[];
  isOnboarded: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  login: (email: string) => void;
  signup: (name: string, email: string) => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const router = useRouter();

  // Load user from local storage on startup
  useEffect(() => {
    const storedUser = localStorage.getItem('skinwiki_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (email: string) => {
    // Mock login: retrieve from local storage or create a dummy session
    // For this demo, we simulate finding a user
    const stored = localStorage.getItem('skinwiki_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.email === email) {
        setUser(parsed);
        router.push(parsed.isOnboarded ? '/profile' : '/onboarding');
        return;
      }
    }
    alert('User not found. Please sign up.');
  };

  const signup = (name: string, email: string) => {
    const newUser: UserProfile = {
      name,
      email,
      isOnboarded: false,
    };
    setUser(newUser);
    localStorage.setItem('skinwiki_user', JSON.stringify(newUser));
    router.push('/onboarding');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('skinwiki_user');
    router.push('/login');
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...data };
      localStorage.setItem('skinwiki_user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}